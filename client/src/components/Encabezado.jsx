import Navegacion from './Navegacion.jsx'

function Encabezado({ vista, cambiarVista, usuario, cerrarSesion }) {

    return (
        <header className="encabezado">

            <button
                className="marca"
                onClick={() => cambiarVista('inicio')}
            >
                Encuentra<span>UV</span>
            </button>

            <Navegacion
                vista={vista}
                cambiarVista={cambiarVista}
                usuario={usuario}
                cerrarSesion={cerrarSesion}
            />

        </header>
    )
}

export default Encabezado