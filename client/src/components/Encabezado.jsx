import Navegacion from './Navegacion.jsx'

function Encabezado({ vista, cambiarVista }) {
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
            />
        </header>
    )
}

export default Encabezado