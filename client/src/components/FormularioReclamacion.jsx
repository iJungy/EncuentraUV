import { useState } from 'react'

function FormularioReclamacion({ reporte, enviar, cancelar }) {

    const [evidencia, setEvidencia] = useState('')
    const [error, setError] = useState('')

    // Validamos la informacion de la reclamacion
    function enviarReclamacion(e) {

        e.preventDefault()
        setError('')

        if (!evidencia.trim()) {
            setError('Escribe cómo puedes demostrar que el objeto te pertenece.')
            return
        }

        if (evidencia.trim().length < 20) {
            setError('Proporciona un poco más de información sobre el objeto.')
            return
        }

        // Verificamos que el objeto pueda ser reclamado
        if (
            reporte.kind !== 'found' ||
            reporte.case_status !== 'open' ||
            reporte.custody_status === 'owner' ||
            reporte.archived_at !== null
        ) {
            setError('Este objeto ya no está disponible para reclamación.')
            return
        }

        const nuevaReclamacion = {
            report_id: reporte.id,
            private_evidence: evidencia.trim(),
            status: 'pending'
        }

        enviar(nuevaReclamacion)
    }

    return (
        <section className="seccion-reclamacion">

            <div className="encabezado-reclamacion">

                <h2>Solicitar reclamación</h2>

                <p>
                    Completa la siguiente información para
                    solicitar la devolución de tu objeto.
                </p>

            </div>

            {/* Informacion del objeto */}
            <div className="resumen-reclamacion">

                {reporte.images?.length > 0 ? (
                    <img
                        src={reporte.images[0].image_path}
                        alt={reporte.description}
                    />
                ) : (
                    <div className="sin-foto-reclamacion">
                        Sin fotografía
                    </div>
                )}

                <div>
                    <h3>{reporte.description}</h3>

                    <p>{reporte.category}</p>

                    <p>{reporte.location_general}</p>

                    <span className="estado-caso open">
                        Caso abierto
                    </span>
                </div>

            </div>

            <form
                className="formulario-reclamacion"
                onSubmit={enviarReclamacion}
            >

                <div className="campo-formulario">

                    <label htmlFor="evidencia">
                        ¿Cómo puedes demostrar que el objeto
                        te pertenece? *
                    </label>

                    <textarea
                        id="evidencia"
                        value={evidencia}
                        onChange={e => setEvidencia(e.target.value)}
                        placeholder="Describe características particulares, marcas, contenido del objeto o detalles que solo tú conozcas..."
                        rows="6"
                        maxLength={1000}
                        required
                    />

                    <span className="contador-evidencia">
                        {evidencia.length} de 1000 caracteres
                    </span>

                </div>

                {/* Aviso de privacidad */}
                <div className="aviso-reporte">

                    <strong>Tu información es privada</strong>

                    <p>
                        La evidencia que proporciones será
                        revisada por el personal autorizado
                        y no aparecerá en el catálogo público.
                    </p>

                </div>

                <p className="aviso-revision">
                    Una vez enviada tu solicitud, quedará
                    pendiente de revisión por un moderador.
                </p>

                {error && (
                    <p
                        className="error-formulario"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                <div className="acciones-formulario">

                    <button
                        type="submit"
                        className="boton-reclamacion"
                    >
                        Enviar solicitud
                    </button>

                    <button
                        type="button"
                        className="boton-cancelar-reporte"
                        onClick={cancelar}
                    >
                        Cancelar
                    </button>

                </div>

            </form>

        </section>
    )
}

export default FormularioReclamacion