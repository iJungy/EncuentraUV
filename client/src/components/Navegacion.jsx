function Navegacion({ vista, cambiarVista }) {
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

            <button
                className={vista === 'misReportes' ? 'activo' : ''}
                onClick={() => cambiarVista('misReportes')}
            >
                Mis reportes
            </button>

            <button
                className="boton-sesion"
                onClick={() => cambiarVista('login')}
            >
                Iniciar sesión
            </button>
        </nav>
    )
}

export default Navegacion