import {
    mostrarTipo,
    mostrarEstado,
    mostrarCustodia,
    mostrarFecha
} from '../utils/reportes.js'

function TarjetaReporte({ reporte, verDetalle }) {
    return (
        <article className="tarjeta-reporte">

            <div className="imagen-reporte">

                {/* Mostramos la fotografia si el reporte tiene una */}
                {reporte.images?.length > 0 ? (
                    <img
                        src={reporte.images[0].image_path}
                        alt={reporte.description}
                    />
                ) : (
                    <span>{reporte.category}</span>
                )}

            </div>

            <div className="informacion-reporte">

                <span className={`tipo-reporte ${reporte.kind}`}>
                    {mostrarTipo(reporte.kind)}
                </span>

                <h3>{reporte.description}</h3>

                <div className="datos-reporte">
                    <p>Categoría: {reporte.category}</p>
                    <p>Ubicación: {reporte.location_general}</p>
                    <p>Fecha: {mostrarFecha(reporte.date_approx)}</p>
                    <p>Estado: {mostrarEstado(reporte.case_status)}</p>
                    <p>Custodia: {mostrarCustodia(reporte.custody_status)}</p>
                </div>

                <button
                    className="boton-detalle"
                    onClick={() => verDetalle(reporte)}
                >
                    Ver detalles
                </button>

            </div>
        </article>
    )
}

export default TarjetaReporte