import { useState } from 'react'

function FormularioLogin({ iniciarSesion, registrar, regresar }) {

    const [correo, setCorreo] = useState('')
    const [contrasena, setContrasena] = useState('')
    const [mostrarContrasena, setMostrarContrasena] = useState(false)
    const [error, setError] = useState('')

    // Validamos los datos del usuario
    async function enviarFormulario(e) {

        e.preventDefault()
        setError('')

        const correoNormalizado = correo.trim().toLowerCase()

        if (!correoNormalizado || !contrasena.trim()) {
            setError('Completa todos los campos.')
            return
        }

        // Permitimos correos de estudiantes y personal de la UV
        const correoInstitucional =
            /^(zs\d{8}@estudiantes\.uv\.mx|[^\s@]+@uv\.mx)$/

        if (!correoInstitucional.test(correoNormalizado)) {
            setError('Ingresa un correo institucional de la UV.')
            return
        }

        try {

            const resultado = await iniciarSesion({
                email: correoNormalizado,
                password: contrasena
            })

            if (!resultado.ok) {
                setError(
                    resultado.mensaje ||
                    'El correo o la contraseña son incorrectos.'
                )
            }

        } catch {
            setError('No se pudo iniciar sesión. Intenta nuevamente.')
        }
    }

    return (
        <form
            className="formulario-login"
            onSubmit={enviarFormulario}
        >

            <div className="campo-formulario">

                <label htmlFor="correo-login">
                    Correo institucional
                </label>

                <input
                    id="correo-login"
                    type="email"
                    value={correo}
                    onChange={e => setCorreo(e.target.value)}
                    placeholder="Tu correo institucional"
                    autoComplete="username"
                    required
                />

                <span className="ayuda-campo">
                    Utiliza tu correo institucional.
                </span>

            </div>

            <div className="campo-formulario">

                <label htmlFor="contrasena-login">
                    Contraseña
                </label>

                <div className="campo-contrasena">

                    <input
                        id="contrasena-login"
                        type={mostrarContrasena ? 'text' : 'password'}
                        value={contrasena}
                        onChange={e => setContrasena(e.target.value)}
                        placeholder="Ingresa tu contraseña"
                        autoComplete="current-password"
                        required
                    />

                    <button
                        type="button"
                        className="boton-mostrar-contrasena"
                        onClick={() =>
                            setMostrarContrasena(actual => !actual)
                        }
                        aria-pressed={mostrarContrasena}
                    >
                        {mostrarContrasena ? 'Ocultar' : 'Mostrar'}
                    </button>

                </div>

            </div>

            {error && (
                <p className="error-formulario" role="alert">
                    {error}
                </p>
            )}

            <button
                type="submit"
                className="boton-iniciar-sesion"
            >
                Iniciar sesión
            </button>

            <div className="opcion-registro">

                <p>¿Todavía no tienes una cuenta?</p>

                <button
                    type="button"
                    className="enlace-autenticacion"
                    onClick={registrar}
                >
                    Regístrate
                </button>

            </div>

            <div className="aviso-reporte">

                <strong>Una comunidad más segura</strong>

                <p>
                    El acceso está reservado a integrantes de
                    la comunidad universitaria para proteger
                    su información.
                </p>

            </div>

            <button
                type="button"
                className="boton-volver-inicio"
                onClick={regresar}
            >
                ← Regresar al inicio
            </button>

        </form>
    )
}

export default FormularioLogin