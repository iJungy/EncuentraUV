function TarjetaRevision({
    reclamacion,
    reporte,
    solicitante
}) {

    const estados = {
        pending: 'Pendiente de revisión',
        approved: 'Aprobada',
        rejected: 'Rechazada'
    }

    const fechaSolicitud = new Date(
        reclamacion.created_at
    ).toLocaleDateString('es-MX')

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

                <div className="evidencia-reclamacion">

                    <h4>Evidencia del estudiante</h4>

                    <p>{reclamacion.private_evidence}</p>

                </div>

                {reclamacion.decision_note && (
                    <div className="observaciones-reclamacion">

                        <h4>Observaciones del moderador</h4>

                        <p>{reclamacion.decision_note}</p>

                    </div>
                )}

            </div>

        </article>
    )
}

export default TarjetaRevision