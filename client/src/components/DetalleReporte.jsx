import { useState } from 'react'
import FormularioReclamacion from './FormularioReclamacion.jsx'
import {
    mostrarTipo,
    mostrarEstado,
    mostrarCustodia,
    mostrarFecha
} from '../utils/reportes.js'

function DetalleReporte({ reporte, regresar }) {

    const [imagenActual, setImagenActual] = useState(0)
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [solicitudEnviada, setSolicitudEnviada] = useState(false)

    const imagenes = reporte.images || []

    // Verificamos si el objeto puede ser reclamado
    const puedeReclamar =
        reporte.kind === 'found' &&
        reporte.case_status === 'open' &&
        reporte.custody_status !== 'owner' &&
        reporte.archived_at === null

    // Mostramos la fotografia anterior
    function imagenAnterior() {
        setImagenActual(actual =>
            actual === 0 ? imagenes.length - 1 : actual - 1
        )
    }

    // Mostramos la siguiente fotografia
    function imagenSiguiente() {
        setImagenActual(actual =>
            actual === imagenes.length - 1 ? 0 : actual + 1
        )
    }

    // Abrimos el formulario de reclamacion
    function solicitarReclamacion() {
        setMostrarFormulario(true)
    }

    // Cerramos el formulario sin enviar la solicitud
    function cancelarReclamacion() {
        setMostrarFormulario(false)
    }

    // Simulamos el envio de la reclamacion
    function enviarReclamacion(nuevaReclamacion) {

        if (nuevaReclamacion.report_id !== reporte.id) {
            return
        }

        setMostrarFormulario(false)
        setSolicitudEnviada(true)
    }

    return (
        <main className="detalle-reporte">

            <button
                className="boton-regresar"
                onClick={regresar}
            >
                ← Regresar a reportes
            </button>

            <h1>{reporte.description}</h1>

            <span className={`tipo-reporte ${reporte.kind}`}>
                {mostrarTipo(reporte.kind)}
            </span>

            {/* Galeria de fotografias */}
            <div className="galeria-reporte">

                {imagenes.length > 0 ? (
                    <>
                        <img
                            className="foto-detalle"
                            src={imagenes[imagenActual]?.image_path}
                            alt={reporte.description}
                        />

                        {imagenes.length > 1 && (
                            <div className="controles-galeria">

                                <button
                                    onClick={imagenAnterior}
                                    aria-label="Fotografía anterior"
                                >
                                    ←
                                </button>

                                <span>
                                    {imagenActual + 1} de {imagenes.length}
                                </span>

                                <button
                                    onClick={imagenSiguiente}
                                    aria-label="Siguiente fotografía"
                                >
                                    →
                                </button>

                            </div>
                        )}
                    </>
                ) : (
                    <div className="sin-fotografias">
                        No hay fotografías disponibles
                    </div>
                )}

            </div>

            {/* Informacion general del objeto */}
            <div className="datos-detalle">

                <div className="campo-detalle">
                    <span>Categoría</span>
                    <strong>{reporte.category}</strong>
                </div>

                <div className="campo-detalle">
                    <span>Fecha aproximada</span>
                    <strong>
                        {mostrarFecha(reporte.date_approx)}
                    </strong>
                </div>

                <div className="campo-detalle ubicacion-detalle">
                    <span>Ubicación</span>
                    <strong>{reporte.location_general}</strong>
                </div>

            </div>

            {/* Estado y custodia del objeto */}
            <div className="estado-custodia">

                <div className="campo-detalle">
                    <span>Estado del caso</span>

                    <strong className={`estado-caso ${reporte.case_status}`}>
                        {mostrarEstado(reporte.case_status)}
                    </strong>
                </div>

                <div className="campo-detalle">
                    <span>Custodia del objeto</span>

                    <strong className="custodia-detalle">
                        {mostrarCustodia(reporte.custody_status)}
                    </strong>
                </div>

            </div>

            {/* Avisos dependiendo del estado del reporte */}
            {reporte.case_status === 'closed' && (
                <p className="aviso-reporte">
                    Este caso ya se encuentra cerrado.
                </p>
            )}

            {puedeReclamar &&
                reporte.custody_status === 'secretariat' && (
                    <p className="aviso-reporte">
                        ⓘ El objeto se encuentra en Secretaría
                        y continúa disponible para reclamación.
                    </p>
                )
            }

            {puedeReclamar &&
                reporte.custody_status === 'finder' && (
                    <p className="aviso-reporte">
                        ⓘ El objeto se encuentra bajo el resguardo
                        de la persona que lo encontró.
                    </p>
                )
            }

            {/* Confirmacion temporal de la solicitud */}
            {solicitudEnviada && (
                <div
                    className="confirmacion-reclamacion"
                    role="status"
                >

                    <h3>Solicitud completada</h3>

                    <p>
                        Tu solicitud se ha procesado correctamente
                        en el modo de prueba.
                    </p>

                </div>
            )}

            {/* Acciones disponibles */}
            {!mostrarFormulario && (
                <div className="acciones-detalle">

                    {puedeReclamar && !solicitudEnviada && (
                        <button
                            className="boton-reclamacion"
                            onClick={solicitarReclamacion}
                        >
                            Solicitar reclamación
                        </button>
                    )}

                    <button
                        className="boton-cerrar-detalle"
                        onClick={regresar}
                    >
                        Cerrar
                    </button>

                </div>
            )}

            {/* Formulario de reclamacion */}
            {mostrarFormulario && puedeReclamar && (
                <FormularioReclamacion
                    reporte={reporte}
                    enviar={enviarReclamacion}
                    cancelar={cancelarReclamacion}
                />
            )}

        </main>
    )
}

export default DetalleReporte