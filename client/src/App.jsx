import { useEffect, useState } from 'react'
import Encabezado from './components/Encabezado.jsx'
import PiePagina from './components/PiePagina.jsx'
import Inicio from './pages/Inicio.jsx'
import Reportes from './pages/Reportes.jsx'
import PublicarReporte from './pages/PublicarReporte.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import MisReportes from './pages/MisReportes.jsx'
import PanelModerador from './pages/PanelModerador.jsx'
import {
    apiRequest,
    clearSession,
    mapClaim,
    mapCustodyEvent,
    mapReport,
    mapUser,
    onSessionExpired,
    readSession,
    saveSession,
} from './api.js'
import './App.css'

async function fetchAllReports(token, role) {
    const reports = []
    let page = 1
    let batch

    do {
        const query = new URLSearchParams({ page: String(page), limit: '50' })

        if (role === 'moderator') {
            query.set('includeArchived', 'true')
        }

        batch = await apiRequest(`/reports?${query}`, { token })
        reports.push(...(batch.data ?? []).map(mapReport))
        page += 1
    } while ((batch.data ?? []).length === 50)

    return reports
}

async function loadDashboard(token, user) {
    const reportsPromise = fetchAllReports(token, user.role)

    const claimsPromise = user.role === 'moderator'
        ? Promise.all(['pending', 'approved', 'rejected'].map(async status => {
            const result = await apiRequest(`/moderation/claims?status=${status}`, { token })
            return result.data ?? []
        })).then(groups => groups.flat())
        : apiRequest('/claims/mine', { token }).then(result => result.data ?? [])

    const eventsPromise = user.role === 'moderator'
        ? apiRequest('/custody-events', { token }).then(result => result.data ?? [])
        : Promise.resolve([])

    const [rawReports, rawClaims, rawEvents] = await Promise.all([
        reportsPromise,
        claimsPromise,
        eventsPromise,
    ])

    const claims = rawClaims.map(mapClaim)
    const events = rawEvents.map(mapCustodyEvent)
    const users = new Map()

    if (user) users.set(user.id, user)

    for (const claim of claims) {
        users.set(claim.claimant_id, claim.claimant)
    }

    for (const event of events) {
        users.set(event.moderator_id, {
            id: event.moderator_id,
            display_name: event.moderator_name,
        })
    }

    return {
        reports: rawReports,
        claims,
        events,
        users: [...users.values()],
    }
}

function App() {
    const [session, setSession] = useState(() => readSession())
    const [vista, setVista] = useState('inicio')
    const [vistaPendiente, setVistaPendiente] = useState(null)
    const [listaReportes, setListaReportes] = useState([])
    const [listaUsuarios, setListaUsuarios] = useState([])
    const [listaReclamaciones, setListaReclamaciones] = useState([])
    const [listaMovimientosCustodia, setListaMovimientosCustodia] = useState([])
    const [cargandoDatos, setCargandoDatos] = useState(() => Boolean(readSession()))
    const [appError, setAppError] = useState('')
    const [recarga, setRecarga] = useState(0)

    const usuario = session?.user ?? null

    useEffect(() => onSessionExpired(() => {
        setSession(null)
        setVista('login')
        setVistaPendiente(null)
        setListaReportes([])
        setListaUsuarios([])
        setListaReclamaciones([])
        setListaMovimientosCustodia([])
        setCargandoDatos(false)
        setAppError('Tu sesión expiró. Inicia sesión nuevamente.')
    }), [])

    useEffect(() => {
        if (!session?.token || !session.user) {
            return undefined
        }

        let vigente = true

        loadDashboard(session.token, session.user)
            .then(snapshot => {
                if (!vigente) return
                setListaReportes(snapshot.reports)
                setListaUsuarios(snapshot.users)
                setListaReclamaciones(snapshot.claims)
                setListaMovimientosCustodia(snapshot.events)
                setAppError('')
            })
            .catch(error => {
                if (vigente) setAppError(error.message)
            })
            .finally(() => {
                if (vigente) setCargandoDatos(false)
            })

        return () => {
            vigente = false
        }
    }, [session, recarga])

    function cambiarVista(nuevaVista) {
        const vistasProtegidas = [
            'reportes',
            'misReportes',
            'publicar',
            'moderador',
        ]

        if (!usuario && vistasProtegidas.includes(nuevaVista)) {
            setVistaPendiente(nuevaVista)
            setVista('login')
            return
        }

        if (nuevaVista === 'moderador' && usuario?.role !== 'moderator') {
            setVista('inicio')
            return
        }

        if (usuario && (nuevaVista === 'login' || nuevaVista === 'registro')) {
            setVista('inicio')
            return
        }

        setVista(nuevaVista)
    }

    function guardarSesion(payload) {
        const nuevaSesion = {
            token: payload.token,
            user: mapUser(payload.user),
        }

        saveSession(nuevaSesion)
        setSession(nuevaSesion)
        setCargandoDatos(true)
        setAppError('')

        let destino = vistaPendiente || 'inicio'

        if (destino === 'moderador' && nuevaSesion.user.role !== 'moderator') {
            destino = 'inicio'
        }

        setVista(destino)
        setVistaPendiente(null)
    }

    async function iniciarSesion(datos) {
        try {
            const result = await apiRequest('/auth/login', {
                method: 'POST',
                body: datos,
            })

            guardarSesion(result.data)
            return { ok: true }
        } catch (error) {
            return { ok: false, mensaje: error.message }
        }
    }

    async function registrarUsuario(datos) {
        try {
            const result = await apiRequest('/auth/register', {
                method: 'POST',
                body: {
                    displayName: datos.display_name,
                    email: datos.email,
                    password: datos.password,
                },
            })

            guardarSesion(result.data)
            return { ok: true }
        } catch (error) {
            return { ok: false, mensaje: error.message }
        }
    }

    function cerrarSesion() {
        clearSession()
        setSession(null)
        setVistaPendiente(null)
        setListaReportes([])
        setListaUsuarios([])
        setListaReclamaciones([])
        setListaMovimientosCustodia([])
        setCargandoDatos(false)
        setAppError('')
        setVista('inicio')
    }

    function reintentarCarga() {
        setAppError('')
        setCargandoDatos(true)
        setRecarga(value => value + 1)
    }

    function regresarInicio() {
        setVistaPendiente(null)
        setVista('inicio')
    }

    async function publicarReporte(datosReporte) {
        if (!session?.token) {
            cambiarVista('publicar')
            return { ok: false, mensaje: 'Inicia sesión para publicar un reporte.' }
        }

        try {
            const result = await apiRequest('/reports', {
                method: 'POST',
                token: session.token,
                body: {
                    kind: datosReporte.kind,
                    category: datosReporte.category,
                    description: datosReporte.description,
                    dateApprox: datosReporte.date_approx,
                    locationGeneral: datosReporte.location_general,
                    images: (datosReporte.images ?? []).map(image => image.image_path),
                },
            })

            setListaReportes(current => [mapReport(result.data), ...current])
            setVista('reportes')
            return { ok: true }
        } catch (error) {
            return { ok: false, mensaje: error.message }
        }
    }

    async function registrarReclamacion(datosReclamacion) {
        try {
            const result = await apiRequest(
                `/reports/${datosReclamacion.report_id}/claims`,
                {
                    method: 'POST',
                    token: session?.token,
                    body: { privateEvidence: datosReclamacion.private_evidence },
                },
            )

            setListaReclamaciones(current => [mapClaim(result.data), ...current])
            return { ok: true }
        } catch (error) {
            return { ok: false, mensaje: error.message }
        }
    }

    async function revisarReclamacion(id, estado, observaciones) {
        try {
            const result = await apiRequest(`/claims/${id}/decision`, {
                method: 'PATCH',
                token: session?.token,
                body: { decision: estado, decisionNote: observaciones },
            })

            const claimActualizada = mapClaim(result.data)
            setListaReclamaciones(current => current.map(claim => (
                claim.id === id ? claimActualizada : claim
            )))
            setRecarga(value => value + 1)
            return { ok: true }
        } catch (error) {
            return { ok: false, mensaje: error.message }
        }
    }

    async function cambiarArchivoReporte(id, archivar) {
        try {
            const result = await apiRequest(`/reports/${id}/archive`, {
                method: 'PATCH',
                token: session?.token,
                body: { archived: archivar },
            })

            const reporteActualizado = mapReport(result.data)
            setListaReportes(current => current.map(report => (
                report.id === id ? reporteActualizado : report
            )))
            return { ok: true }
        } catch (error) {
            return { ok: false, mensaje: error.message }
        }
    }

    async function registrarMovimientoCustodia(id, accion, observaciones) {
        const reclamacionAprobada = listaReclamaciones.find(claim => (
            claim.report_id === id && claim.status === 'approved'
        ))

        if (accion === 'delivery_to_owner' && !reclamacionAprobada) {
            return { ok: false, mensaje: 'El objeto no tiene una reclamación aprobada.' }
        }

        try {
            await apiRequest(`/reports/${id}/custody-events`, {
                method: 'POST',
                token: session?.token,
                body: {
                    type: accion,
                    note: observaciones,
                    ...(accion === 'delivery_to_owner'
                        ? { claimId: reclamacionAprobada.id }
                        : {}),
                },
            })

            setRecarga(value => value + 1)
            return { ok: true }
        } catch (error) {
            return { ok: false, mensaje: error.message }
        }
    }

    return (
        <div className="app">
            <Encabezado
                vista={vista}
                cambiarVista={cambiarVista}
                usuario={usuario}
                cerrarSesion={cerrarSesion}
            />

            <div className="contenido">
                {appError && (
                    <div className="aviso-reporte" role="alert">
                        <p>{appError}</p>
                        {session && (
                            <button
                                type="button"
                                className="boton-nueva-publicacion"
                                onClick={reintentarCarga}
                            >
                                Reintentar conexión
                            </button>
                        )}
                    </div>
                )}

                {cargandoDatos && (
                    <p role="status">Cargando información guardada…</p>
                )}

                {vista === 'inicio' && <Inicio cambiarVista={cambiarVista} />}

                {vista === 'login' && !usuario && (
                    <Login
                        iniciarSesion={iniciarSesion}
                        registrar={() => cambiarVista('registro')}
                        regresar={regresarInicio}
                    />
                )}

                {vista === 'registro' && !usuario && (
                    <Registro
                        registrarUsuario={registrarUsuario}
                        iniciarSesion={() => cambiarVista('login')}
                        regresar={regresarInicio}
                    />
                )}

                {vista === 'reportes' && usuario && (
                    <Reportes
                        reportes={listaReportes}
                        usuario={usuario}
                        reclamaciones={listaReclamaciones.filter(claim => (
                            claim.claimant_id === usuario.id
                        ))}
                        registrarReclamacion={registrarReclamacion}
                    />
                )}

                {vista === 'misReportes' && usuario && (
                    <MisReportes
                        reportes={listaReportes}
                        reclamaciones={listaReclamaciones.filter(claim => (
                            claim.claimant_id === usuario.id
                        ))}
                        usuario={usuario}
                        cambiarVista={cambiarVista}
                    />
                )}

                {vista === 'publicar' && usuario && (
                    <PublicarReporte
                        publicar={publicarReporte}
                        cancelar={regresarInicio}
                    />
                )}

                {vista === 'moderador' && usuario?.role === 'moderator' && (
                    <PanelModerador
                        reportes={listaReportes}
                        reclamaciones={listaReclamaciones}
                        usuarios={listaUsuarios}
                        usuario={usuario}
                        revisarReclamacion={revisarReclamacion}
                        cambiarArchivoReporte={cambiarArchivoReporte}
                        movimientosCustodia={listaMovimientosCustodia}
                        registrarMovimientoCustodia={registrarMovimientoCustodia}
                    />
                )}
            </div>

            <PiePagina />
        </div>
    )
}

export default App
