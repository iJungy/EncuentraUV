import { useState } from 'react'
import TarjetaRevision from '../components/TarjetaRevision.jsx'

function PanelModerador({
    reportes = [],
    reclamaciones = [],
    usuarios = [],
    usuario,
    revisarReclamacion
}) {

    const [pestana, setPestana] = useState('reclamaciones')

    const [filtroReclamacion, setFiltroReclamacion] = useState('pending')

    // Obtenemos los reportes que no estan archivados
    const reportesActivos = reportes.filter(
        reporte => reporte.archived_at === null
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
                        Consulta los reportes publicados,
                        archivados y cerrados.
                    </p>

                    <p>
                        Reportes activos: {reportesActivos.length}
                    </p>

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

                    <p>
                        Objetos en Secretaría:
                        {' '}{objetosSecretaria.length}
                    </p>

                </section>
            )}

        </main>
    )
}

export default PanelModerador