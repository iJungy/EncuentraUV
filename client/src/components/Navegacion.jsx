function Navegacion({ vista, cambiarVista, usuario, cerrarSesion }) {

    return (
        <nav className="navegacion">

            <button
                className={vista === 'inicio' ? 'activo' : ''}
                onClick={() => cambiarVista('inicio')}
            >
                Inicio
            </button>

            <button
                className={vista === 'reportes' ? 'activo' : ''}
                onClick={() => cambiarVista('reportes')}
            >
                Reportes
            </button>

            {/* Opciones para usuarios con sesion activa */}
            {usuario && (
                <>
                    <button
                        className={vista === 'misReportes' ? 'activo' : ''}
                        onClick={() => cambiarVista('misReportes')}
                    >
                        Mis reportes
                    </button>

                    <button
                        className={vista === 'publicar' ? 'activo' : ''}
                        onClick={() => cambiarVista('publicar')}
                    >
                        Publicar reporte
                    </button>
                </>
            )}

            {/* Opcion exclusiva para moderadores */}
            {usuario?.role === 'moderator' && (
                <button
            className={`boton-moderador ${vista === 'moderador' ? 'activo' : ''}`}
            onClick={() => cambiarVista('moderador')}
                 >
             Panel del moderador
            </button>
            )}

            {/* Mostramos la informacion del usuario activo */}
            {usuario ? (
                <div className="usuario-navegacion">

                    <div className="informacion-usuario">

                        <strong>{usuario.display_name}</strong>

                        <span>
                            {usuario.role === 'moderator'
                                ? 'Moderador'
                                : 'Estudiante'}
                        </span>

                    </div>

                    <button
                        className="boton-cerrar-sesion"
                        onClick={cerrarSesion}
                    >
                        Cerrar sesión
                    </button>

                </div>
            ) : (
                <button
                    className="boton-sesion"
                    onClick={() => cambiarVista('login')}
                >
                    Iniciar sesión
                </button>
            )}

        </nav>
    )
}

export default Navegacion