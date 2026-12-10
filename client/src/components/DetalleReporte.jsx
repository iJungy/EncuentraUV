import { useState } from 'react'
import FormularioReclamacion from './FormularioReclamacion.jsx'
import {
    mostrarTipo,
    mostrarEstado,
    mostrarCustodia,
    mostrarFecha
} from '../utils/reportes.js'

function DetalleReporte({
    reporte,
    usuario,
    reclamaciones = [],
    registrarReclamacion,
    regresar
}) {

    const [imagenActual, setImagenActual] = useState(0)
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [errorReclamacion, setErrorReclamacion] = useState('')

    const imagenes = reporte.images || []

    // Verificamos si el objeto esta disponible
    const objetoDisponible =
        reporte.kind === 'found' &&
        reporte.case_status === 'open' &&
        reporte.custody_status !== 'owner' &&
        reporte.archived_at === null

    // Verificamos si el reporte pertenece al usuario
    const esReportePropio =
        reporte.created_by === usuario?.id

    // Buscamos si existe una reclamacion pendiente
    const reclamacionPendiente = reclamaciones.find(
        reclamacion => reclamacion.status === 'pending'
    )

    // Buscamos si existe una reclamacion aprobada
    const reclamacionAprobada = reclamaciones.find(
        reclamacion => reclamacion.status === 'approved'
    )

    // Verificamos si el objeto ya fue entregado
    const objetoEntregado =
        Boolean(reclamacionAprobada) &&
        reporte.custody_status === 'owner' &&
        reporte.case_status === 'closed'

    // Buscamos si existe una reclamacion rechazada
    const reclamacionRechazada = reclamaciones.find(
        reclamacion => reclamacion.status === 'rejected'
    )

    // Verificamos si el usuario puede reclamar el objeto
    const puedeReclamar =
        objetoDisponible &&
        usuario?.role === 'student' &&
        !esReportePropio &&
        !reclamacionPendiente &&
        !reclamacionAprobada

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

        setErrorReclamacion('')

        if (puedeReclamar) {
            setMostrarFormulario(true)
        }
    }

    // Cerramos el formulario
    function cancelarReclamacion() {

        setMostrarFormulario(false)
        setErrorReclamacion('')
    }

    // Registramos la solicitud de reclamacion
    async function enviarReclamacion(datosReclamacion) {

        setErrorReclamacion('')

        try {
            const resultado = await registrarReclamacion(datosReclamacion)

            if (!resultado.ok) {

                setErrorReclamacion(resultado.mensaje)
                return
            }

            setMostrarFormulario(false)
        } catch (error) {
            setErrorReclamacion(error.message || 'No se pudo enviar la reclamación.')
        }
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

            {/* Avisos sobre el estado del objeto */}
            {reporte.case_status === 'closed' && (
                <p className="aviso-reporte">
                    Este caso ya se encuentra cerrado.
                </p>
            )}

            {objetoDisponible &&
                reporte.custody_status === 'secretariat' && (
                    <p className="aviso-reporte">
                        ⓘ El objeto se encuentra en Secretaría.
                    </p>
                )
            }

            {objetoDisponible &&
                reporte.custody_status === 'finder' && (
                    <p className="aviso-reporte">
                        ⓘ El objeto se encuentra bajo el resguardo
                        de la persona que lo encontró.
                    </p>
                )
            }

            {/* Aviso para el autor del reporte */}
            {esReportePropio && (
                <div className="aviso-reporte">

                    <strong>Este reporte fue publicado por ti.</strong>

                    {objetoDisponible && (
                        <p>
                            No puedes solicitar una reclamación
                            de tus propios reportes.
                        </p>
                    )}

                </div>
            )}

            {/* Reclamacion pendiente */}
            {reclamacionPendiente && (
                <div
                    className="aviso-reclamacion pendiente"
                    role="status"
                >

                    <h3>Reclamación pendiente</h3>

                    <p>
                        Tu solicitud está pendiente de revisión.
                        Espera a que un moderador la revise.
                    </p>

                    <span>
                        Fecha de solicitud: {
                            new Date(reclamacionPendiente.created_at)
                                .toLocaleDateString('es-MX')
                }
                    </span>

                </div>
            )}

            {/* Reclamacion aprobada */}
            {reclamacionAprobada && (
                <div className="aviso-reclamacion aprobada">

                    <h3>
                        {objetoEntregado
                            ? 'Objeto entregado'
                            : 'Reclamación aprobada'}
                    </h3>

                    {objetoEntregado ? (

                        <p>
                            Tu objeto fue entregado correctamente.
                            El caso se encuentra cerrado.
                        </p>

                    ) : (

                        <>
                            <p>
                                Tu solicitud fue aprobada por un moderador.
                            </p>

                            <p>
                                La entrega del objeto todavía está pendiente.
                            </p>
                        </>

                    )}

                </div>
            )}

            {/* Reclamacion rechazada */}
            {reclamacionRechazada &&
                !reclamacionPendiente &&
                !reclamacionAprobada && (
                    <div className="aviso-reclamacion rechazada">

                        <h3>Reclamación rechazada</h3>

                        <p>
                            Tu solicitud anterior no fue aprobada.
                        </p>

                        {puedeReclamar && (
                            <p>
                                Puedes enviar una nueva solicitud
                                con información adicional.
                            </p>
                        )}

                    </div>
                )
            }

            {/* Acciones disponibles */}
            {(!mostrarFormulario || !puedeReclamar) && (
                <div className="acciones-detalle">

                    {puedeReclamar && (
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

            {/* Errores al registrar la solicitud */}
            {errorReclamacion && (
                <p className="error-formulario" role="alert">
                    {errorReclamacion}
                </p>
            )}

        </main>
    )
}

export default DetalleReporte
