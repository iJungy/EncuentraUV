import { useState } from 'react'

function FormularioRegistro({ registrarUsuario, iniciarSesion, regresar }) {

    const [nombre, setNombre] = useState('')
    const [correo, setCorreo] = useState('')
    const [contrasena, setContrasena] = useState('')
    const [confirmarContrasena, setConfirmarContrasena] = useState('')
    const [mostrarContrasena, setMostrarContrasena] = useState(false)
    const [error, setError] = useState('')

    // Validamos los datos del nuevo usuario
    async function enviarFormulario(e) {

        e.preventDefault()
        setError('')

        const nombreNormalizado = nombre.trim()
        const correoNormalizado = correo.trim().toLowerCase()

        // Verificamos que todos los campos esten completos
        if (
            !nombreNormalizado ||
            !correoNormalizado ||
            !contrasena.trim() ||
            !confirmarContrasena.trim()
        ) {
            setError('Completa todos los campos.')
            return
        }

        // Validamos el nombre
        if (nombreNormalizado.length < 3) {
            setError('Ingresa un nombre válido.')
            return
        }

        // Solo permitimos el registro publico de estudiantes
        const correoInstitucional =
            /^zs\d{8}@estudiantes\.uv\.mx$/

        if (!correoInstitucional.test(correoNormalizado)) {
            setError('Ingresa un correo institucional de estudiante.')
            return
        }

        // Validamos la longitud de la contraseña
        if (contrasena.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres.')
            return
        }

        // Verificamos que las contraseñas coincidan
        if (contrasena !== confirmarContrasena) {
            setError('Las contraseñas no coinciden.')
            return
        }

        // Preparamos los datos del nuevo usuario
        const nuevoUsuario = {
            display_name: nombreNormalizado,
            email: correoNormalizado,
            password: contrasena
        }

        try {

            const resultado = await registrarUsuario(nuevoUsuario)

            if (!resultado.ok) {
                setError(
                    resultado.mensaje ||
                    'No se pudo completar el registro.'
                )
            }

        } catch {
            setError('Ocurrió un error. Intenta nuevamente.')
        }
    }

    return (
        <form
            className="formulario-registro"
            onSubmit={enviarFormulario}
        >

            <div className="campo-formulario">

                <label htmlFor="nombre-registro">
                    Nombre completo
                </label>

                <input
                    id="nombre-registro"
                    type="text"
                    value={nombre}
                    onChange={e => setNombre(e.target.value)}
                    placeholder="Ingresa tu nombre completo"
                    autoComplete="name"
                    maxLength={100}
                    required
                />

            </div>

            <div className="campo-formulario">

                <label htmlFor="correo-registro">
                    Correo institucional
                </label>

                <input
                    id="correo-registro"
                    type="email"
                    value={correo}
                    onChange={e => setCorreo(e.target.value)}
                    placeholder="Ingresa tu correo institucional"
                    autoComplete="email"
                    required
                />

                <span className="ayuda-campo">
                    Utiliza tu correo institucional de estudiante.
                </span>

            </div>

            <div className="campo-formulario">

                <label htmlFor="contrasena-registro">
                    Contraseña
                </label>

                <div className="campo-contrasena">

                    <input
                        id="contrasena-registro"
                        type={mostrarContrasena ? 'text' : 'password'}
                        value={contrasena}
                        onChange={e => setContrasena(e.target.value)}
                        placeholder="Crea una contraseña"
                        autoComplete="new-password"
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

                <span className="ayuda-campo">
                    Utiliza al menos 8 caracteres.
                    No utilices la contraseña de tu correo institucional.
                </span>

            </div>

            <div className="campo-formulario">

                <label htmlFor="confirmar-contrasena">
                    Confirmar contraseña
                </label>

                <input
                    id="confirmar-contrasena"
                    type={mostrarContrasena ? 'text' : 'password'}
                    value={confirmarContrasena}
                    onChange={e =>
                        setConfirmarContrasena(e.target.value)
                    }
                    placeholder="Escribe nuevamente tu contraseña"
                    autoComplete="new-password"
                    required
                />

            </div>

            {error && (
                <p className="error-formulario" role="alert">
                    {error}
                </p>
            )}

            <button
                type="submit"
                className="boton-crear-cuenta"
            >
                Crear cuenta
            </button>

            <div className="opcion-registro">

                <p>¿Ya tienes una cuenta?</p>

                <button
                    type="button"
                    className="enlace-autenticacion"
                    onClick={iniciarSesion}
                >
                    Inicia sesión
                </button>

            </div>

            <div className="aviso-reporte">

                <strong>Una comunidad de confianza</strong>

                <p>
                    EncuentraUV es un espacio para ayudar a
                    nuestra comunidad universitaria a recuperar
                    sus objetos perdidos. Utiliza la plataforma
                    de manera responsable.
                </p>

            </div>

            <div className="aviso-reporte">

                <strong>Acceso para moderadores</strong>

                <p>
                    Las cuentas de docentes, personal de Secretaría
                    y estudiantes de servicio social con funciones
                    de moderación deberán ser autorizadas previamente.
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

export default FormularioRegistro