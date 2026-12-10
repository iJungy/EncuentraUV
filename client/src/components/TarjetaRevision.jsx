import { useState } from 'react'

function TarjetaRevision({
    reclamacion,
    reporte,
    solicitante,
    revisarReclamacion
}) {

    const [observaciones, setObservaciones] = useState('')
    const [error, setError] = useState('')
    const [decision, setDecision] = useState(null)

    const estados = {
        pending: 'Pendiente de revisión',
        approved: 'Aprobada',
        rejected: 'Rechazada'
    }

    const fechaSolicitud = new Date(
        reclamacion.created_at
    ).toLocaleDateString('es-MX')

    // Validamos las observaciones antes de confirmar
    function prepararDecision(estado) {

        setError('')

        if (!observaciones.trim()) {
            setError('Escribe el motivo de tu decisión.')
            return
        }

        setDecision(estado)
    }

    // Cancelamos la decision
    function cancelarDecision() {
        setDecision(null)
        setError('')
    }

    // Confirmamos la revision de la solicitud
    async function confirmarDecision() {

        setError('')

        try {

            const resultado = await revisarReclamacion(
                reclamacion.id,
                decision,
                observaciones
            )

            if (!resultado.ok) {
                setError(resultado.mensaje)
                setDecision(null)
                return
            }

            setDecision(null)
            setObservaciones('')

        } catch {

            setError('No se pudo guardar la decisión.')
            setDecision(null)
        }
    }

    return (
        <article className="tarjeta-reclamacion">

            <div className="imagen-reclamacion">

                {reporte?.images?.length > 0 ? (
                    <img
                        src={reporte.images[0].image_path}
                        alt={reporte.description}
                    />
                ) : (
                    <span>Sin fotografía</span>
                )}

            </div>

            <div className="contenido-reclamacion">

                <span className={
                    `estado-reclamacion ${reclamacion.status}`
                }>
                    {estados[reclamacion.status]}
                </span>

                <h3>
                    {reporte?.description || 'Reporte no disponible'}
                </h3>

                <p>
                    Categoría: {reporte?.category || 'No disponible'}
                </p>

                <p>
                    Ubicación: {reporte?.location_general || 'No disponible'}
                </p>

                <p>Fecha de solicitud: {fechaSolicitud}</p>

                {/* Informacion del estudiante */}
                <div className="datos-solicitante">

                    <h4>Información del solicitante</h4>

                    <p>
                        Nombre: {
                            solicitante?.display_name ||
                            'Usuario no disponible'
                        }
                    </p>

                    <p>
                        Correo: {
                            solicitante?.email ||
                            'No disponible'
                        }
                    </p>

                </div>

                {/* Evidencia de la reclamacion */}
                <div className="evidencia-reclamacion">

                    <h4>Evidencia del estudiante</h4>

                    <p>{reclamacion.private_evidence}</p>

                </div>

                {/* Observaciones de solicitudes revisadas */}
                {reclamacion.decision_note && (
                    <div className="observaciones-reclamacion">

                        <h4>Observaciones del moderador</h4>

                        <p>{reclamacion.decision_note}</p>

                        {reclamacion.decided_at && (
                            <p>
                                Fecha de revisión: {
                                    new Date(
                                        reclamacion.decided_at
                                    ).toLocaleDateString('es-MX')
                                }
                            </p>
                        )}

                    </div>
                )}

                {/* Solo revisamos solicitudes pendientes */}
                {reclamacion.status === 'pending' && (

                    <div className="revision-solicitud">

                        <h4>Revisión de la solicitud</h4>

                        <div className="campo-formulario">

                            <label htmlFor={`observaciones-${reclamacion.id}`}>
                                Observaciones del moderador *
                            </label>

                            <textarea
                                id={`observaciones-${reclamacion.id}`}
                                value={observaciones}
                                onChange={e => {
                                    setObservaciones(e.target.value)
                                    setError('')
                                    setDecision(null)
                                }}
                                placeholder="Escribe el motivo de tu decisión..."
                                rows="4"
                                maxLength={1000}
                            />

                            <span className="contador-evidencia">
                                {observaciones.length} de 1000 caracteres
                            </span>

                        </div>

                        <p className="aviso-observaciones">
                            Las observaciones serán visibles
                            para el estudiante solicitante.
                        </p>

                        {error && (
                            <p className="error-formulario" role="alert">
                                {error}
                            </p>
                        )}

                        {!decision && (
                            <div className="acciones-revision">

                                <button
                                    type="button"
                                    className="boton-aprobar"
                                    onClick={() =>
                                        prepararDecision('approved')
                                    }
                                >
                                    Aprobar solicitud
                                </button>

                                <button
                                    type="button"
                                    className="boton-rechazar"
                                    onClick={() =>
                                        prepararDecision('rejected')
                                    }
                                >
                                    Rechazar solicitud
                                </button>

                            </div>
                        )}

                        {/* Confirmacion de la decision */}
                        {decision && (

                            <div className="confirmacion-decision">

                                <h4>Confirmar decisión</h4>

                                <p>
                                    ¿Estás seguro de que deseas {
                                        decision === 'approved'
                                            ? 'aprobar'
                                            : 'rechazar'
                                    } esta solicitud?
                                </p>

                                <p>
                                    Una vez confirmada, no podrás
                                    modificar esta decisión desde el panel.
                                </p>

                                <div className="acciones-revision">

                                    <button
                                        type="button"
                                        className={
                                            decision === 'approved'
                                                ? 'boton-aprobar'
                                                : 'boton-rechazar'
                                        }
                                        onClick={confirmarDecision}
                                    >
                                        Confirmar decisión
                                    </button>

                                    <button
                                        type="button"
                                        className="boton-cancelar-decision"
                                        onClick={cancelarDecision}
                                    >
                                        Cancelar
                                    </button>

                                </div>

                            </div>

                        )}

                    </div>

                )}

            </div>

        </article>
    )
}

export default TarjetaRevision