import { useState } from 'react'
import TarjetaRevision from '../components/TarjetaRevision.jsx'
import TarjetaReporteModerador from '../components/TarjetaReporteModerador.jsx'
import DetalleReporte from '../components/DetalleReporte.jsx'
import TarjetaCustodia from '../components/TarjetaCustodia.jsx'
import HistorialCustodia from '../components/HistorialCustodia.jsx'

function PanelModerador({
    reportes = [],
    reclamaciones = [],
    usuarios = [],
    usuario,
    revisarReclamacion,
    cambiarArchivoReporte,
    movimientosCustodia = [],
    registrarMovimientoCustodia
}) {

    const [pestana, setPestana] = useState('reclamaciones')

    const [filtroReclamacion, setFiltroReclamacion] = useState('pending')

    const [filtroReporte, setFiltroReporte] = useState('activos')

    const [reporteSeleccionado, setReporteSeleccionado] = useState(null)

    const [filtroCustodia, setFiltroCustodia] = useState('todos')

    // Obtenemos los reportes que no estan archivados
    const reportesActivos = reportes.filter(
        reporte => reporte.archived_at === null
    )

    // Obtenemos los reportes archivados
    const reportesArchivados = reportes.filter(
        reporte => reporte.archived_at !== null
    )

    // Obtenemos las reclamaciones pendientes
    const reclamacionesPendientes = reclamaciones.filter(
        reclamacion => reclamacion.status === 'pending'
    )

    // Obtenemos los objetos que estan en Secretaria
    const objetosSecretaria = reportesActivos.filter(
        reporte =>
            reporte.kind === 'found' &&
            reporte.custody_status === 'secretariat' &&
            reporte.case_status === 'open'
    )

    // Obtenemos los casos cerrados
    const casosCerrados = reportesActivos.filter(
        reporte => reporte.case_status === 'closed'
    )

    // Filtramos las reclamaciones segun su estado
    const reclamacionesFiltradas = reclamaciones.filter(
        reclamacion =>
            filtroReclamacion === 'todas' ||
            reclamacion.status === filtroReclamacion
    )

    // Filtramos los reportes segun su estado de archivo
    const reportesFiltrados = reportes.filter(reporte => {

        if (filtroReporte === 'activos') {
            return reporte.archived_at === null
        }

        if (filtroReporte === 'archivados') {
            return reporte.archived_at !== null
        }

        return true
    })

    // Obtenemos la informacion actual del reporte seleccionado
    const detalleSeleccionado = reporteSeleccionado
        ? reportes.find(
            reporte => reporte.id === reporteSeleccionado.id
        )
        : null

    // Verificamos que el usuario sea moderador
    if (usuario?.role !== 'moderator') {
        return (
            <main className="pagina-moderador">

                <h1>Acceso restringido</h1>

                <p>
                    No tienes permiso para acceder a esta sección.
                </p>

            </main>
        )
    }

    // Mostramos los detalles del reporte seleccionado
    if (detalleSeleccionado) {
        return (
            <DetalleReporte
                key={detalleSeleccionado.id}
                reporte={detalleSeleccionado}
                usuario={usuario}
                reclamaciones={[]}
                regresar={() => setReporteSeleccionado(null)}
            />
        )
    }

    // Filtramos los objetos encontrados segun su custodia
    const objetosCustodia = reportesActivos.filter(
        reporte =>
            reporte.kind === 'found' &&
            (
                filtroCustodia === 'todos' ||
                reporte.custody_status === filtroCustodia
            )
    )

    return (
        <main className="pagina-moderador">

            <h1>Panel del moderador</h1>

            <p className="subtitulo-reportes">
                Administra los reportes, las reclamaciones
                y la devolución de objetos de nuestra
                comunidad universitaria.
            </p>

            {/* Estadisticas generales */}
            <div className="resumen-moderador">

                <div className="estadistica-moderador">
                    <strong>{reportesActivos.length}</strong>
                    <span>Reportes activos</span>
                </div>

                <div className="estadistica-moderador">
                    <strong>{reclamacionesPendientes.length}</strong>
                    <span>Reclamaciones pendientes</span>
                </div>

                <div className="estadistica-moderador">
                    <strong>{objetosSecretaria.length}</strong>
                    <span>Objetos en Secretaría</span>
                </div>

                <div className="estadistica-moderador">
                    <strong>{casosCerrados.length}</strong>
                    <span>Casos cerrados</span>
                </div>

            </div>

            {/* Navegacion del panel */}
            <div className="pestanas-moderador">

                <button
                    className={
                        pestana === 'reclamaciones' ? 'activa' : ''
                    }
                    onClick={() => setPestana('reclamaciones')}
                >
                    Reclamaciones
                </button>

                <button
                    className={
                        pestana === 'reportes' ? 'activa' : ''
                    }
                    onClick={() => setPestana('reportes')}
                >
                    Reportes
                </button>

                <button
                    className={
                        pestana === 'custodia' ? 'activa' : ''
                    }
                    onClick={() => setPestana('custodia')}
                >
                    Custodia
                </button>

            </div>

            {/* Administracion de reclamaciones */}
            {pestana === 'reclamaciones' && (
                <section>

                    <h2>Administrar reclamaciones</h2>

                    <p>
                        Consulta y revisa las solicitudes
                        realizadas por los estudiantes.
                    </p>

                    {/* Filtro de reclamaciones */}
                    <div className="filtro-reclamaciones">

                        <label htmlFor="estado-reclamacion">
                            Estado de la solicitud
                        </label>

                        <select
                            id="estado-reclamacion"
                            value={filtroReclamacion}
                            onChange={e =>
                                setFiltroReclamacion(e.target.value)
                            }
                        >
                            <option value="pending">
                                Pendientes
                            </option>

                            <option value="approved">
                                Aprobadas
                            </option>

                            <option value="rejected">
                                Rechazadas
                            </option>

                            <option value="todas">
                                Todas
                            </option>

                        </select>

                    </div>

                    <p>
                        Solicitudes encontradas: {
                            reclamacionesFiltradas.length
                        }
                    </p>

                    {/* Mostramos las reclamaciones */}
                    {reclamacionesFiltradas.length === 0 ? (

                        <div className="sin-resultados">

                            <h3>No hay reclamaciones</h3>

                            <p>
                                No encontramos solicitudes con
                                el estado seleccionado.
                            </p>

                        </div>

                    ) : (

                        <div className="lista-mis-reclamaciones">

                            {reclamacionesFiltradas.map(reclamacion => {

                                // Buscamos el reporte relacionado
                                const reporte = reportes.find(
                                    elemento =>
                                        elemento.id === reclamacion.report_id
                                )

                                // Buscamos al estudiante solicitante
                                const solicitante = usuarios.find(
                                    elemento =>
                                        elemento.id === reclamacion.claimant_id
                                )

                                return (
                                    <TarjetaRevision
                                        key={reclamacion.id}
                                        reclamacion={reclamacion}
                                        reporte={reporte}
                                        solicitante={solicitante}
                                        revisarReclamacion={revisarReclamacion}
                                    />
                                )
                            })}

                        </div>

                    )}

                </section>
            )}

            {/* Administracion de reportes */}
            {pestana === 'reportes' && (
                <section>

                    <h2>Administrar reportes</h2>

                    <p>
                        Consulta y administra los reportes
                        publicados por la comunidad universitaria.
                    </p>

                    {/* Resumen de publicaciones */}
                    <div className="resumen-archivo">

                        <p>
                            Reportes activos: {reportesActivos.length}
                        </p>

                        <p>
                            Reportes archivados: {reportesArchivados.length}
                        </p>

                    </div>

                    {/* Filtro de reportes */}
                    <div className="filtro-reclamaciones">

                        <label htmlFor="estado-publicacion">
                            Estado de la publicación
                        </label>

                        <select
                            id="estado-publicacion"
                            value={filtroReporte}
                            onChange={e =>
                                setFiltroReporte(e.target.value)
                            }
                        >
                            <option value="activos">
                                Reportes activos
                            </option>

                            <option value="archivados">
                                Reportes archivados
                            </option>

                            <option value="todos">
                                Todos los reportes
                            </option>

                        </select>

                    </div>

                    <p>
                        Reportes encontrados: {reportesFiltrados.length}
                    </p>

                    {/* Mostramos los reportes */}
                    {reportesFiltrados.length === 0 ? (

                        <div className="sin-resultados">

                            <h3>No hay reportes</h3>

                            <p>
                                No encontramos publicaciones
                                con el estado seleccionado.
                            </p>

                        </div>

                    ) : (

                        <div className="lista-reportes-moderador">

                            {reportesFiltrados.map(reporte => (

                                <TarjetaReporteModerador
                                    key={reporte.id}
                                    reporte={reporte}
                                    verDetalle={setReporteSeleccionado}
                                    cambiarArchivoReporte={cambiarArchivoReporte}
                                />

                            ))}

                        </div>

                    )}

                </section>
            )}

                        {/* Administracion de custodia */}
            {pestana === 'custodia' && (
                <section>

                    <h2>Gestión de custodia</h2>

                    <p>
                        Registra el traslado y la entrega
                        de los objetos encontrados.
                    </p>

                    <div className="filtro-reclamaciones">

                        <label htmlFor="filtro-custodia">
                            Estado de custodia
                        </label>

                        <select
                            id="filtro-custodia"
                            value={filtroCustodia}
                            onChange={e =>
                                setFiltroCustodia(e.target.value)
                            }
                        >

                            <option value="todos">
                                Todos los objetos
                            </option>

                            <option value="finder">
                                Persona que lo encontró
                            </option>

                            <option value="secretariat">
                                Secretaría
                            </option>

                            <option value="owner">
                                Propietario
                            </option>

                        </select>

                    </div>

                    <p>
                        Objetos encontrados: {objetosCustodia.length}
                    </p>

                    {objetosCustodia.length === 0 ? (

                        <div className="sin-resultados">

                            <h3>No hay objetos</h3>

                            <p>
                                No encontramos objetos con
                                la custodia seleccionada.
                            </p>

                        </div>

                    ) : (

                        <div className="lista-reportes-moderador">

                            {objetosCustodia.map(reporte => {

                                // Buscamos la reclamacion aprobada
                                const reclamacionAprobada =
                                    reclamaciones.find(
                                        reclamacion =>
                                            reclamacion.report_id === reporte.id &&
                                            reclamacion.status === 'approved'
                                    )

                                // Buscamos al propietario
                                const solicitante = usuarios.find(
                                    elemento =>
                                        elemento.id ===
                                        reclamacionAprobada?.claimant_id
                                )

                                return (

                                    <TarjetaCustodia
                                        key={reporte.id}
                                        reporte={reporte}
                                        reclamacionAprobada={reclamacionAprobada}
                                        solicitante={solicitante}
                                        registrarMovimientoCustodia={
                                            registrarMovimientoCustodia
                                        }
                                    />

                                )
                            })}

                        </div>

                    )}

                    <HistorialCustodia
                        movimientos={movimientosCustodia}
                        reportes={reportes}
                        usuarios={usuarios}
                    />

                </section>
            )}

        </main>
    )
}

export default PanelModerador