import { useState } from 'react'
import Encabezado from './components/Encabezado.jsx'
import PiePagina from './components/PiePagina.jsx'
import Inicio from './pages/Inicio.jsx'
import Reportes from './pages/Reportes.jsx'
import PublicarReporte from './pages/PublicarReporte.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import reportes from './data/reportes.js'
import reclamaciones from './data/reclamaciones.js'
import MisReportes from './pages/MisReportes.jsx'
import PanelModerador from './pages/PanelModerador.jsx'
import movimientosCustodia from './data/movimientosCustodia.js'
import './App.css'

// Cuentas ficticias para pruebas locales
const usuariosPrueba = [
    {
        id: 1,
        display_name: 'Estudiante de prueba',
        email: 'zs00000001@estudiantes.uv.mx',
        password: 'Prueba123',
        role: 'student'
    },
    {
        id: 2,
        display_name: 'Moderador de prueba',
        email: 'moderador@uv.mx',
        password: 'Prueba123',
        role: 'moderator'
    }
]

function App() {

    const [vista, setVista] = useState('inicio')
    const [listaReportes, setListaReportes] = useState(reportes)
    const [listaUsuarios, setListaUsuarios] = useState(usuariosPrueba)
    const [listaReclamaciones, setListaReclamaciones] =
        useState(reclamaciones)

    const [usuario, setUsuario] = useState(null)
    const [vistaPendiente, setVistaPendiente] = useState(null)
    const [listaMovimientosCustodia, setListaMovimientosCustodia] =
    useState(movimientosCustodia)

    // Controlamos el acceso a las diferentes paginas
    function cambiarVista(nuevaVista) {

        const vistasProtegidas = [
            'reportes',
            'misReportes',
            'publicar',
            'moderador'
        ]

        if (!usuario && vistasProtegidas.includes(nuevaVista)) {
            setVistaPendiente(nuevaVista)
            setVista('login')
            return
        }

        // Solo los moderadores pueden acceder a su panel
        if (
            nuevaVista === 'moderador' &&
            usuario?.role !== 'moderator'
        ) {
            setVista('inicio')
            return
        }

        if (
            usuario &&
            (nuevaVista === 'login' || nuevaVista === 'registro')
        ) {
            setVista('inicio')
            return
        }

        setVista(nuevaVista)
    }

    // Simulamos el inicio de sesion
    function iniciarSesion(datos) {

        const usuarioEncontrado = listaUsuarios.find(
            cuenta =>
                cuenta.email === datos.email &&
                cuenta.password === datos.password
        )

        if (!usuarioEncontrado) {
            return {
                ok: false,
                mensaje: 'El correo o la contraseña son incorrectos.'
            }
        }

        const usuarioActivo = {
            id: usuarioEncontrado.id,
            display_name: usuarioEncontrado.display_name,
            email: usuarioEncontrado.email,
            role: usuarioEncontrado.role
        }

        setUsuario(usuarioActivo)

        let destino = vistaPendiente || 'inicio'

        if (
            destino === 'moderador' &&
            usuarioActivo.role !== 'moderator'
        ) {
            destino = 'inicio'
        }

        setVista(destino)
        setVistaPendiente(null)

        return { ok: true }
    }

    // Simulamos el registro de un nuevo estudiante
    function registrarUsuario(datos) {

        const correo = datos.email.trim().toLowerCase()

        const correoInstitucional =
            /^zs\d{8}@estudiantes\.uv\.mx$/

        if (!correoInstitucional.test(correo)) {
            return {
                ok: false,
                mensaje: 'Ingresa un correo institucional de estudiante.'
            }
        }

        const correoExistente = listaUsuarios.some(
            cuenta => cuenta.email === correo
        )

        if (correoExistente) {
            return {
                ok: false,
                mensaje: 'Este correo ya está registrado.'
            }
        }

        const nuevoUsuario = {
            id: Date.now(),
            display_name: datos.display_name.trim(),
            email: correo,
            password: datos.password,
            role: 'student'
        }

        setListaUsuarios(actuales => [
            ...actuales,
            nuevoUsuario
        ])

        setVista('login')

        return { ok: true }
    }

    // Cerramos la sesion del usuario
    function cerrarSesion() {

        setUsuario(null)
        setVistaPendiente(null)
        setVista('inicio')
    }

    // Regresamos a la pagina de inicio
    function regresarInicio() {

        setVistaPendiente(null)
        setVista('inicio')
    }

    // Registramos un nuevo reporte
    function publicarReporte(datosReporte) {

        if (!usuario) {
            cambiarVista('publicar')
            return
        }

        const nuevoReporte = {
            ...datosReporte,
            id: Date.now(),
            created_by: usuario.id,
            created_at: new Date().toISOString()
        }

        setListaReportes(actuales => [
            nuevoReporte,
            ...actuales
        ])

        setVista('reportes')
    }

    // Registramos una nueva reclamacion
    function registrarReclamacion(datosReclamacion) {

        // Verificamos que exista una sesion activa
        if (!usuario) {
            return {
                ok: false,
                mensaje: 'Debes iniciar sesión.'
            }
        }

        // Solo los estudiantes pueden reclamar objetos
        if (usuario.role !== 'student') {
            return {
                ok: false,
                mensaje: 'No tienes permiso para realizar reclamaciones.'
            }
        }

        // Buscamos el reporte correspondiente
        const reporte = listaReportes.find(
            elemento => elemento.id === datosReclamacion.report_id
        )

        if (!reporte) {
            return {
                ok: false,
                mensaje: 'No encontramos este reporte.'
            }
        }

        // Verificamos que el objeto siga disponible
        if (
            reporte.kind !== 'found' ||
            reporte.case_status !== 'open' ||
            reporte.custody_status === 'owner' ||
            reporte.archived_at !== null
        ) {
            return {
                ok: false,
                mensaje: 'Este objeto ya no está disponible para reclamación.'
            }
        }

        // Evitamos que el usuario reclame sus propios reportes
        if (reporte.created_by === usuario.id) {
            return {
                ok: false,
                mensaje: 'No puedes reclamar un objeto que tú publicaste.'
            }
        }

        // Buscamos solicitudes pendientes del mismo usuario
        const reclamacionExistente = listaReclamaciones.some(
            reclamacion =>
                reclamacion.report_id === reporte.id &&
                reclamacion.claimant_id === usuario.id &&
                reclamacion.status === 'pending'
        )

        if (reclamacionExistente) {
            return {
                ok: false,
                mensaje: 'Ya tienes una solicitud pendiente para este objeto.'
            }
        }

        // Verificamos si ya existe una reclamacion aprobada
        const reclamacionAprobada = listaReclamaciones.some(
            reclamacion =>
                reclamacion.report_id === reporte.id &&
                reclamacion.status === 'approved'
        )

        if (reclamacionAprobada) {
            return {
                ok: false,
                mensaje: 'Este objeto ya tiene una reclamación aprobada.'
            }
        }

        // Validamos la evidencia
        const evidencia =
            typeof datosReclamacion.private_evidence === 'string'
                ? datosReclamacion.private_evidence.trim()
                : ''

        if (evidencia.length < 20 || evidencia.length > 1000) {
            return {
                ok: false,
                mensaje: 'La evidencia debe tener entre 20 y 1000 caracteres.'
            }
        }

        // Creamos la nueva reclamacion
        const nuevaReclamacion = {
            id: Date.now(),
            report_id: reporte.id,
            claimant_id: usuario.id,
            private_evidence: evidencia,
            status: 'pending',
            reviewer_id: null,
            decision_note: null,
            created_at: new Date().toISOString(),
            decided_at: null
        }

        setListaReclamaciones(actuales => [
            nuevaReclamacion,
            ...actuales
        ])

        return { ok: true }
    }

    // Revisamos una reclamacion como moderador
    function revisarReclamacion(id, estado, observaciones) {

        if (usuario?.role !== 'moderator') {
            return { ok: false, mensaje: 'No tienes permiso para revisar solicitudes.' }
        }

        if (estado !== 'approved' && estado !== 'rejected') {
            return { ok: false, mensaje: 'La decisión no es válida.' }
        }

        const reclamacion = listaReclamaciones.find(
            elemento => elemento.id === id
        )

        if (!reclamacion) {
            return { ok: false, mensaje: 'No encontramos esta reclamación.' }
        }

        if (reclamacion.status !== 'pending') {
            return { ok: false, mensaje: 'Esta solicitud ya fue revisada.' }
        }

        const reporte = listaReportes.find(
            elemento => elemento.id === reclamacion.report_id
        )

        if (!reporte) {
            return { ok: false, mensaje: 'No encontramos el reporte relacionado.' }
        }

        const nota = typeof observaciones === 'string'
            ? observaciones.trim()
            : ''

        if (!nota) {
            return { ok: false, mensaje: 'Escribe el motivo de tu decisión.' }
        }

        if (nota.length > 1000) {
            return { ok: false, mensaje: 'Las observaciones son demasiado largas.' }
        }

        // Verificamos que el objeto siga disponible antes de aprobar
        if (estado === 'approved') {
            if (
                reporte.kind !== 'found' ||
                reporte.case_status !== 'open' ||
                reporte.archived_at !== null ||
                reporte.custody_status === 'owner'
            ) {
                return { ok: false, mensaje: 'Este objeto ya no está disponible.' }
            }

            const existeAprobada = listaReclamaciones.some(
                elemento =>
                    elemento.report_id === reclamacion.report_id &&
                    elemento.status === 'approved'
            )

            if (existeAprobada) {
                return { ok: false, mensaje: 'Este objeto ya tiene una solicitud aprobada.' }
            }
        }

        // Guardamos la decision sin cerrar el reporte
        setListaReclamaciones(actuales =>
            actuales.map(elemento =>
                elemento.id === id
                    ? {
                        ...elemento,
                        status: estado,
                        reviewer_id: usuario.id,
                        decision_note: nota,
                        decided_at: new Date().toISOString()
                    }
                    : elemento
            )
        )

        return { ok: true }
    }

    // Archivamos o restauramos un reporte
    function cambiarArchivoReporte(id, archivar) {

        // Verificamos los permisos del usuario
        if (usuario?.role !== 'moderator') {
            return {
                ok: false,
                mensaje: 'No tienes permiso para realizar esta acción.'
            }
        }

        // Validamos la accion
        if (typeof archivar !== 'boolean') {
            return {
                ok: false,
                mensaje: 'La acción no es válida.'
            }
        }

        // Buscamos el reporte
        const reporte = listaReportes.find(
            elemento => elemento.id === id
        )

        if (!reporte) {
            return {
                ok: false,
                mensaje: 'No encontramos el reporte.'
            }
        }

        // Verificamos que el reporte no este archivado
        if (archivar && reporte.archived_at !== null) {
            return {
                ok: false,
                mensaje: 'Este reporte ya está archivado.'
            }
        }

        // Verificamos que el reporte pueda restaurarse
        if (!archivar && reporte.archived_at === null) {
            return {
                ok: false,
                mensaje: 'Este reporte no está archivado.'
            }
        }

        // Evitamos archivar reportes con solicitudes pendientes
        if (archivar) {

            const tienePendientes = listaReclamaciones.some(
                reclamacion =>
                    reclamacion.report_id === id &&
                    reclamacion.status === 'pending'
            )

            if (tienePendientes) {
                return {
                    ok: false,
                    mensaje: 'El reporte tiene reclamaciones pendientes.'
                }
            }

            // Verificamos si existe una entrega pendiente
            const tieneEntregaPendiente = listaReclamaciones.some(
                reclamacion =>
                    reclamacion.report_id === id &&
                    reclamacion.status === 'approved' &&
                    reporte.custody_status !== 'owner'
            )

            if (tieneEntregaPendiente) {
                return {
                    ok: false,
                    mensaje: 'La entrega del objeto todavía está pendiente.'
                }
            }
        }

        // Actualizamos el estado de archivo del reporte
        setListaReportes(actuales =>
            actuales.map(elemento =>
                elemento.id === id
                    ? {
                        ...elemento,
                        archived_at: archivar
                            ? new Date().toISOString()
                            : null
                    }
                    : elemento
            )
        )

        return { ok: true }
    }
            // Registramos los movimientos de custodia
    function registrarMovimientoCustodia(id, accion, observaciones) {

        // Verificamos los permisos del usuario
        if (usuario?.role !== 'moderator') {
            return {
                ok: false,
                mensaje: 'No tienes permiso para realizar esta acción.'
            }
        }

        // Validamos el tipo de movimiento
        if (
            accion !== 'transfer_to_secretariat' &&
            accion !== 'delivery_to_owner'
        ) {
            return {
                ok: false,
                mensaje: 'El movimiento no es válido.'
            }
        }

        // Buscamos el reporte
        const reporte = listaReportes.find(
            elemento => elemento.id === id
        )

        if (!reporte) {
            return {
                ok: false,
                mensaje: 'No encontramos el reporte.'
            }
        }

        // Validamos que el objeto pueda cambiar de custodia
        if (
            reporte.kind !== 'found' ||
            reporte.case_status !== 'open' ||
            reporte.archived_at !== null
        ) {
            return {
                ok: false,
                mensaje: 'Este reporte no permite movimientos de custodia.'
            }
        }

        // Validamos las observaciones
        const nota = typeof observaciones === 'string'
            ? observaciones.trim()
            : ''

        if (!nota) {
            return {
                ok: false,
                mensaje: 'Escribe las observaciones del movimiento.'
            }
        }

        if (nota.length > 1000) {
            return {
                ok: false,
                mensaje: 'Las observaciones son demasiado largas.'
            }
        }

        let nuevaCustodia
        let nuevoEstado = reporte.case_status
        let reclamacionAprobada = null

        // Trasladamos el objeto a Secretaria
        if (accion === 'transfer_to_secretariat') {

            if (reporte.custody_status !== 'finder') {
                return {
                    ok: false,
                    mensaje: 'El objeto no puede trasladarse a Secretaría.'
                }
            }

            nuevaCustodia = 'secretariat'
        }

        // Entregamos el objeto a su propietario
        if (accion === 'delivery_to_owner') {

            if (reporte.custody_status !== 'secretariat') {
                return {
                    ok: false,
                    mensaje: 'El objeto debe estar en Secretaría.'
                }
            }

            // Buscamos una reclamacion aprobada
            reclamacionAprobada = listaReclamaciones.find(
                reclamacion =>
                    reclamacion.report_id === id &&
                    reclamacion.status === 'approved'
            )

            if (!reclamacionAprobada) {
                return {
                    ok: false,
                    mensaje: 'El objeto no tiene una reclamación aprobada.'
                }
            }

            nuevaCustodia = 'owner'
            nuevoEstado = 'closed'
        }

        const fechaMovimiento = new Date().toISOString()

        // Creamos el registro del movimiento
        const nuevoMovimiento = {
            id: crypto.randomUUID(),
            report_id: reporte.id,
            event_type: accion,
            from_status: reporte.custody_status,
            to_status: nuevaCustodia,
            moderator_id: usuario.id,
            claim_id: reclamacionAprobada?.id ?? null,
            note: nota,
            created_at: fechaMovimiento
        }

        // Actualizamos la custodia y el estado del reporte
        setListaReportes(actuales =>
            actuales.map(elemento =>
                elemento.id === id
                    ? {
                        ...elemento,
                        custody_status: nuevaCustodia,
                        case_status: nuevoEstado
                    }
                    : elemento
            )
        )

        // Guardamos el movimiento en el historial
        setListaMovimientosCustodia(actuales => [
            nuevoMovimiento,
            ...actuales
        ])

        // Rechazamos las solicitudes pendientes al cerrar el caso
        if (accion === 'delivery_to_owner') {

            setListaReclamaciones(actuales =>
                actuales.map(reclamacion =>
                    reclamacion.report_id === id &&
                    reclamacion.status === 'pending'
                        ? {
                            ...reclamacion,
                            status: 'rejected',
                            reviewer_id: usuario.id,
                            decision_note: 'El objeto ya fue entregado a su propietario.',
                            decided_at: fechaMovimiento
                        }
                        : reclamacion
                )
            )
        }

        return { ok: true }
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

                {vista === 'inicio' && (
                    <Inicio
                        cambiarVista={cambiarVista}
                    />
                )}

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
                        reclamaciones={listaReclamaciones.filter(
                            reclamacion =>
                                reclamacion.claimant_id === usuario.id
                        ).map(({ private_evidence, ...datos }) => datos)}
                        registrarReclamacion={registrarReclamacion}
                    />
                )}

                {vista === 'misReportes' && usuario && (
                    <MisReportes
                        reportes={listaReportes}
                        reclamaciones={listaReclamaciones.filter(
                            reclamacion =>
                                reclamacion.claimant_id === usuario.id
                        )}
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
