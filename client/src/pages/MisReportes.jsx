import { useState } from 'react'
import TarjetaReporte from '../components/TarjetaReporte.jsx'
import DetalleReporte from '../components/DetalleReporte.jsx'
import TarjetaReclamacion from '../components/TarjetaReclamacion.jsx'

function MisReportes({
    reportes,
    reclamaciones = [],
    usuario,
    cambiarVista
}) {

    const [pestana, setPestana] = useState('publicaciones')
    const [seleccionado, setSeleccionado] = useState(null)

    // Obtenemos los reportes publicados por el usuario
    const misReportes = reportes.filter(
        reporte =>
            reporte.created_by === usuario.id &&
            reporte.archived_at === null
    )

    // Obtenemos las reclamaciones del usuario
    const misReclamaciones = reclamaciones.filter(
        reclamacion =>
            reclamacion.claimant_id === usuario.id
    )

    // Contamos los reportes segun su estado
    const totalReportes = misReportes.length

    const reportesAbiertos = misReportes.filter(
        reporte => reporte.case_status === 'open'
    ).length

    const reportesCerrados = misReportes.filter(
        reporte => reporte.case_status === 'closed'
    ).length

    // Buscamos el reporte seleccionado
    const reporteSeleccionado = seleccionado
        ? misReportes.find(
            reporte => reporte.id === seleccionado.id
        )
        : null

    // Mostramos los detalles de una publicacion propia
    if (reporteSeleccionado) {
        return (
            <DetalleReporte
                key={reporteSeleccionado.id}
                reporte={reporteSeleccionado}
                usuario={usuario}
                regresar={() => setSeleccionado(null)}
            />
        )
    }

    return (
        <main className="pagina-mis-reportes">

            <h1>Mis reportes</h1>

            <p className="subtitulo-reportes">
                Consulta y da seguimiento a tus publicaciones
                y solicitudes.
            </p>

            <div className="resumen-mis-reportes">

                <div className="estadistica-reporte">
                    <strong>{totalReportes}</strong>
                    <span>Publicados</span>
                </div>

                <div className="estadistica-reporte">
                    <strong>{reportesAbiertos}</strong>
                    <span>Abiertos</span>
                </div>

                <div className="estadistica-reporte">
                    <strong>{reportesCerrados}</strong>
                    <span>Cerrados</span>
                </div>

            </div>

            <div className="pestanas-mis-reportes">

                <button
                    className={
                        pestana === 'publicaciones' ? 'activa' : ''
                    }
                    onClick={() => setPestana('publicaciones')}
                >
                    Mis publicaciones
                </button>

                {usuario.role === 'student' && (
                    <button
                        className={
                            pestana === 'reclamaciones' ? 'activa' : ''
                        }
                        onClick={() => setPestana('reclamaciones')}
                    >
                        Mis reclamaciones
                    </button>
                )}

            </div>

            {/* Publicaciones del usuario */}
            {pestana === 'publicaciones' && (
                <section>

                    <div className="encabezado-mis-publicaciones">

                        <div>
                            <h2>Mis publicaciones</h2>

                            <p>
    Tienes {misReportes.length} {
        misReportes.length === 1
            ? 'reporte publicado'
            : 'reportes publicados'
    }.
</p>
                        </div>

                        <button
                            className="boton-nueva-publicacion"
                            onClick={() => cambiarVista('publicar')}
                        >
                            + Publicar nuevo reporte
                        </button>

                    </div>

                    {misReportes.length === 0 ? (

                        <div className="sin-resultados">

                            <h3>Aún no tienes publicaciones</h3>

                            <p>
                                Cuando publiques un objeto perdido
                                o encontrado, aparecerá aquí.
                            </p>

                        </div>

                    ) : (

                        <div className="lista-reportes">

                            {misReportes.map(reporte => (

                                <TarjetaReporte
                                    key={reporte.id}
                                    reporte={reporte}
                                    verDetalle={setSeleccionado}
                                />

                            ))}

                        </div>

                    )}

                </section>
            )}

            {/* Reclamaciones del usuario */}
{pestana === 'reclamaciones' &&
    usuario.role === 'student' && (
        <section>

            <h2>Mis reclamaciones</h2>

            <p>
    Tienes {misReclamaciones.length} {
        misReclamaciones.length === 1
            ? 'solicitud'
            : 'solicitudes'
    }.
</p>

            {misReclamaciones.length === 0 ? (

                <div className="sin-resultados">

                    <h3>Aún no tienes reclamaciones</h3>

                    <p>
                        Cuando solicites la devolución de un objeto,
                        podrás consultar aquí el estado de tu solicitud.
                    </p>

                    <button
                        className="boton-nueva-publicacion"
                        onClick={() => cambiarVista('reportes')}
                    >
                        Explorar reportes
                    </button>

                </div>

            ) : (

                <div className="lista-mis-reclamaciones">

                    {misReclamaciones.map(reclamacion => {

                        const reporte = reportes.find(
                            elemento =>
                                elemento.id === reclamacion.report_id
                        )

                        return (
                            <TarjetaReclamacion
                                key={reclamacion.id}
                                reclamacion={reclamacion}
                                reporte={reporte}
                            />
                        )
                    })}

                </div>

            )}

        </section>
    )
}

        </main>
    )
}

export default MisReportes