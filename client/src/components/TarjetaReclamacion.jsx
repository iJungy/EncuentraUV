function TarjetaReclamacion({ reclamacion, reporte }) {

    // Verificamos si el objeto ya fue entregado
    const objetoEntregado =
        reclamacion.status === 'approved' &&
        reporte?.custody_status === 'owner' &&
        reporte?.case_status === 'closed'

    // Textos para los estados de la reclamacion
    const estados = {
        pending: 'Pendiente de revisión',
        approved: objetoEntregado ? 'Entregada' : 'Aprobada',
        rejected: 'Rechazada'
    }

    const mensajes = {
        pending: 'Tu solicitud está pendiente de revisión por un moderador.',

        approved: objetoEntregado
            ? 'Tu objeto fue entregado correctamente. El caso se encuentra cerrado.'
            : 'Tu solicitud fue aprobada por un moderador. La entrega está pendiente.',

        rejected: 'Tu solicitud no fue aprobada.'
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

                {reporte && (
                    <>
                        <p>Categoría: {reporte.category}</p>

                        <p>Ubicación: {reporte.location_general}</p>
                    </>
                )}

                <p>Fecha de solicitud: {fechaSolicitud}</p>

                <div className={
                    `mensaje-reclamacion ${reclamacion.status}`
                }>
                    {mensajes[reclamacion.status]}
                </div>

                <div className="evidencia-reclamacion">

                    <h4>Mi evidencia</h4>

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

export default TarjetaReclamacion