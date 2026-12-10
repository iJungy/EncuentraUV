import { useState } from 'react'
import {
    mostrarTipo,
    mostrarEstado,
    mostrarCustodia,
    mostrarFecha
} from '../utils/reportes.js'

function TarjetaReporteModerador({
    reporte,
    cambiarArchivoReporte,
    verDetalle
}) {

    const [confirmar, setConfirmar] = useState(false)
    const [error, setError] = useState('')

    // Verificamos si el reporte esta archivado
    const archivado = reporte.archived_at !== null

    // Obtenemos la primera fotografia
    const imagen = reporte.images?.[0]?.image_path

    // Mostramos la confirmacion de la accion
    function solicitarConfirmacion() {
        setError('')
        setConfirmar(true)
    }

    // Cancelamos la accion
    function cancelarAccion() {
        setConfirmar(false)
        setError('')
    }

    // Archivamos o restauramos el reporte
    async function confirmarAccion() {

        setError('')

        try {

            const resultado = await cambiarArchivoReporte(
                reporte.id,
                !archivado
            )

            if (!resultado.ok) {
                setError(resultado.mensaje)
                return
            }

            setConfirmar(false)

        } catch {
            setError('No se pudo actualizar el reporte.')
        }
    }

    return (
        <article className="tarjeta-reporte-moderador">

            <div className="imagen-reporte-moderador">

                {imagen ? (
                    <img
                        src={imagen}
                        alt={reporte.description}
                    />
                ) : (
                    <span>Sin fotografía</span>
                )}

            </div>

            <div className="contenido-reporte-moderador">

                <div className="etiquetas-reporte-moderador">

                    <span className={`tipo-reporte ${reporte.kind}`}>
                        {mostrarTipo(reporte.kind)}
                    </span>

                    {archivado && (
                        <span className="etiqueta-archivado">
                            Archivado
                        </span>
                    )}

                </div>

                <h3>{reporte.description}</h3>

                <p>Categoría: {reporte.category}</p>

                <p>Ubicación: {reporte.location_general}</p>

                <p>
                    Fecha aproximada: {
                        mostrarFecha(reporte.date_approx)
                    }
                </p>

                <p>
                    Estado: {mostrarEstado(reporte.case_status)}
                </p>

                <p>
                    Custodia: {mostrarCustodia(reporte.custody_status)}
                </p>

                {archivado && (
                    <p className="fecha-archivo">
                        Fecha de archivo: {
                            new Date(
                                reporte.archived_at
                            ).toLocaleDateString('es-MX')
                        }
                    </p>
                )}

                {!confirmar && (
                    <div className="acciones-reporte-moderador">

                        <button
                            type="button"
                            className="boton-detalle-moderador"
                            onClick={() => verDetalle(reporte)}
                        >
                            Ver detalles
                        </button>

                        <button
                            type="button"
                            className={
                                archivado
                                    ? 'boton-restaurar-reporte'
                                    : 'boton-archivar-reporte'
                            }
                            onClick={solicitarConfirmacion}
                        >
                            {archivado
                                ? 'Restaurar publicación'
                                : 'Archivar publicación'
                            }
                        </button>

                    </div>
                )}

                {confirmar && (
                    <div className="confirmacion-archivo">

                        <h4>Confirmar acción</h4>

                        <p>
                            {archivado
                                ? '¿Deseas restaurar esta publicación?'
                                : '¿Deseas archivar esta publicación?'
                            }
                        </p>

                        <p>
                            {archivado
                                ? 'El reporte volverá a aparecer en el catálogo.'
                                : 'El reporte dejará de aparecer en el catálogo, pero conservará su información e historial.'
                            }
                        </p>

                        {error && (
                            <p
                                className="error-formulario"
                                role="alert"
                            >
                                {error}
                            </p>
                        )}

                        <div className="acciones-reporte-moderador">

                            <button
                                type="button"
                                className={
                                    archivado
                                        ? 'boton-restaurar-reporte'
                                        : 'boton-archivar-reporte'
                                }
                                onClick={confirmarAccion}
                            >
                                Confirmar acción
                            </button>

                            <button
                                type="button"
                                className="boton-cancelar-reporte"
                                onClick={cancelarAccion}
                            >
                                Cancelar
                            </button>

                        </div>

                    </div>
                )}

            </div>

        </article>
    )
}

export default TarjetaReporteModerador