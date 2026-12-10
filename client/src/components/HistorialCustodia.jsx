import { mostrarCustodia } from '../utils/reportes.js'

function HistorialCustodia({
    movimientos = [],
    reportes = [],
    usuarios = []
}) {

    return (
        <section className="historial-custodia">

            <h2>Historial de custodia</h2>

            <p>
                Consulta los traslados y las entregas
                registrados por los moderadores.
            </p>

            <p>
                Movimientos registrados: {movimientos.length}
            </p>

            {movimientos.length === 0 ? (

                <div className="sin-resultados">

                    <h3>No hay movimientos registrados</h3>

                    <p>
                        Los movimientos de custodia aparecerán aquí.
                    </p>

                </div>

            ) : (

                <div className="lista-historial-custodia">

                    {movimientos.map(movimiento => {

                        // Buscamos el reporte relacionado
                        const reporte = reportes.find(
                            elemento =>
                                elemento.id === movimiento.report_id
                        )

                        // Buscamos al moderador responsable
                        const moderador = usuarios.find(
                            elemento =>
                                elemento.id === movimiento.moderator_id
                        )

                        const esEntrega =
                            movimiento.event_type === 'delivery_to_owner'

                        return (

                            <article
                                className="movimiento-custodia"
                                key={movimiento.id}
                            >

                                <span className={
                                    esEntrega
                                        ? 'etiqueta-movimiento entrega'
                                        : 'etiqueta-movimiento traslado'
                                }>
                                    {esEntrega
                                        ? 'Entrega al propietario'
                                        : 'Traslado a Secretaría'
                                    }
                                </span>

                                <h3>
                                    {reporte?.description ||
                                        'Reporte no disponible'}
                                </h3>

                                <div className="ruta-custodia">

                                    <span>
                                        {mostrarCustodia(
                                            movimiento.from_status
                                        )}
                                    </span>

                                    <span>→</span>

                                    <span>
                                        {mostrarCustodia(
                                            movimiento.to_status
                                        )}
                                    </span>

                                </div>

                                <p>
                                    <strong>Moderador:</strong>{' '}
                                    {moderador?.display_name ||
                                        'Usuario no disponible'}
                                </p>

                                <p>
                                    <strong>Fecha:</strong>{' '}
                                    {new Date(
                                        movimiento.created_at
                                    ).toLocaleString('es-MX')}
                                </p>

                                <div className="nota-custodia">

                                    <strong>Observaciones</strong>

                                    <p>{movimiento.note}</p>

                                </div>

                            </article>

                        )
                    })}

                </div>

            )}

        </section>
    )
}

export default HistorialCustodia