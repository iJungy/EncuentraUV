
import {
    mostrarTipo,
    mostrarEstado,
    mostrarCustodia,
    mostrarFecha
} from '../utils/reportes.js'

function DetalleReporte({ reporte, regresar }) {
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

            <div className="datos-detalle">
                <p>Categoría: {reporte.category}</p>
                <p>Ubicación: {reporte.location_general}</p>
                <p>Fecha aproximada: {mostrarFecha(reporte.date_approx)}</p>
                <p>Estado del caso: {mostrarEstado(reporte.case_status)}</p>
                <p>Custodia: {mostrarCustodia(reporte.custody_status)}</p>
            </div>

            {reporte.case_status === 'closed' && (
                <p className="aviso-reporte">
                    Este caso ya se encuentra cerrado.
                </p>
            )}

            {reporte.case_status === 'open' &&
                reporte.custody_status === 'secretariat' && (
                    <p className="aviso-reporte">
                        El objeto se encuentra resguardado en Secretaría
                        y el caso continúa abierto.
                    </p>
                )
            }

        </main>
    )
}

export default DetalleReporte
