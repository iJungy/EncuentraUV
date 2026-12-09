function Inicio({ cambiarVista }) {
    return (
        <main className="inicio">
            <section className="bienvenida">
                <span className="etiqueta">
                    Tu comunidad universitaria
                </span>

                <h1>¿Perdiste algo?</h1>

                <p>
                    Encuentra tus objetos y ayuda a otros
                    a recuperar los suyos.
                </p>

                <div className="acciones">
                    <button
                        className="boton-principal"
                        onClick={() => cambiarVista('publicar')}
                    >
                        + Publicar reporte
                    </button>

                    <button
                        className="boton-secundario"
                        onClick={() => cambiarVista('reportes')}
                    >
                        Buscar objetos
                    </button>
                </div>
            </section>
        </main>
    )
}

export default Inicio