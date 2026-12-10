import { useState } from 'react'
import {
    mostrarEstado,
    mostrarCustodia
} from '../utils/reportes.js'

function TarjetaCustodia({
    reporte,
    reclamacionAprobada,
    solicitante,
    registrarMovimientoCustodia
}) {

    const [observaciones, setObservaciones] = useState('')
    const [confirmar, setConfirmar] = useState(false)
    const [error, setError] = useState('')
    const [procesando, setProcesando] = useState(false)

    const imagen = reporte.images?.[0]?.image_path

    // Verificamos los movimientos disponibles
    const puedeTrasladar =
        reporte.custody_status === 'finder' &&
        reporte.case_status === 'open' &&
        reporte.archived_at === null

    const puedeEntregar =
        reporte.custody_status === 'secretariat' &&
        reporte.case_status === 'open' &&
        reporte.archived_at === null &&
        Boolean(reclamacionAprobada)

    const accion = puedeTrasladar
        ? 'transfer_to_secretariat'
        : 'delivery_to_owner'

    // Validamos las observaciones
    function prepararMovimiento() {

        setError('')

        if (!observaciones.trim()) {
            setError('Escribe las observaciones del movimiento.')
            return
        }

        setConfirmar(true)
    }

    // Cancelamos el movimiento
    function cancelarMovimiento() {
        setConfirmar(false)
        setError('')
    }

    // Registramos el movimiento
    async function confirmarMovimiento() {

        setError('')
        setProcesando(true)

        try {

            const resultado = await registrarMovimientoCustodia(
                reporte.id,
                accion,
                observaciones
            )

            if (!resultado.ok) {
                setError(resultado.mensaje)
                return
            }

            setObservaciones('')
            setConfirmar(false)

        } catch {
            setError('No se pudo registrar el movimiento.')
        } finally {
            setProcesando(false)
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

                <h3>{reporte.description}</h3>

                <p>Categoría: {reporte.category}</p>

                <p>Ubicación: {reporte.location_general}</p>

                <p>
                    Estado: {mostrarEstado(reporte.case_status)}
                </p>

                <p>
                    Custodia: {mostrarCustodia(reporte.custody_status)}
                </p>

                {/* Informacion de la reclamacion */}
                {reclamacionAprobada && (
                    <div className="aviso-custodia aprobado">

                        <strong>Reclamación aprobada</strong>

                        <p>
                            Solicitante: {
                                solicitante?.display_name ||
                                'Usuario no disponible'
                            }
                        </p>

                    </div>
                )}

                {/* Objetos que esperan una reclamacion */}
                {reporte.custody_status === 'secretariat' &&
                    reporte.case_status === 'open' &&
                    !reclamacionAprobada && (

                    <div className="aviso-custodia pendiente">

                        <p>
                            El objeto está en Secretaría,
                            en espera de una reclamación aprobada.
                        </p>

                    </div>
                )}

                {/* Objetos entregados */}
                {reporte.custody_status === 'owner' && (
                    <div className="aviso-custodia aprobado">

                        <strong>Objeto entregado</strong>

                        <p>El caso se encuentra cerrado.</p>

                    </div>
                )}

                {/* Registro de movimientos */}
                {(puedeTrasladar || puedeEntregar) && (

                    <div className="formulario-custodia">

                        <label htmlFor={`nota-custodia-${reporte.id}`}>
                            Observaciones del movimiento
                        </label>

                        <textarea
                            id={`nota-custodia-${reporte.id}`}
                            value={observaciones}
                            onChange={e =>
                                setObservaciones(e.target.value)
                            }
                            placeholder="Escribe las observaciones..."
                            maxLength={1000}
                            rows={4}
                            disabled={confirmar || procesando}
                        />

                        <small>
                            {observaciones.length}/1000 caracteres
                        </small>

                        {error && (
                            <p
                                className="error-formulario"
                                role="alert"
                            >
                                {error}
                            </p>
                        )}

                        {!confirmar && (

                            <div className="acciones-reporte-moderador">

                                <button
                                    type="button"
                                    className={
                                        puedeTrasladar
                                            ? 'boton-trasladar'
                                            : 'boton-restaurar-reporte'
                                    }
                                    onClick={prepararMovimiento}
                                >
                                    {puedeTrasladar
                                        ? 'Registrar traslado a Secretaría'
                                        : 'Registrar entrega al propietario'
                                    }
                                </button>

                            </div>

                        )}

                        {confirmar && (

                            <div className="confirmacion-archivo">

                                <h4>Confirmar movimiento</h4>

                                <p>
                                    {puedeTrasladar
                                        ? '¿Confirmas que el objeto fue recibido en Secretaría?'
                                        : '¿Confirmas que el objeto fue entregado a su propietario?'
                                    }
                                </p>

                                <p>
                                    {puedeTrasladar
                                        ? 'Se actualizará la custodia del objeto.'
                                        : 'El caso se cerrará y la entrega quedará registrada en el historial.'
                                    }
                                </p>

                                <div className="acciones-reporte-moderador">

                                    <button
                                        type="button"
                                        className="boton-restaurar-reporte"
                                        onClick={confirmarMovimiento}
                                        disabled={procesando}
                                    >
                                        {procesando
                                            ? 'Registrando...'
                                            : 'Confirmar movimiento'
                                        }
                                    </button>

                                    <button
                                        type="button"
                                        className="boton-cancelar-reporte"
                                        onClick={cancelarMovimiento}
                                        disabled={procesando}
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

export default TarjetaCustodia