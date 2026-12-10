import FormularioRegistro from '../components/FormularioRegistro.jsx'

function Registro({ registrarUsuario, iniciarSesion, regresar }) {

    return (
        <main className="pagina-autenticacion">

            <div className="tarjeta-autenticacion">

                <div className="marca-autenticacion">

                    <div className="simbolo-autenticacion">
                        UV
                    </div>

                    <h1>
                        Encuentra<span>UV</span>
                    </h1>

                    <p>Comunidad universitaria</p>

                </div>

                <div className="encabezado-autenticacion">

                    <h2>¡Únete a nuestra comunidad!</h2>

                    <p>
                        Crea una cuenta para reportar objetos
                        perdidos, encontrados y ayudar a otros
                        integrantes de nuestra universidad.
                    </p>

                </div>

                <FormularioRegistro
                    registrarUsuario={registrarUsuario}
                    iniciarSesion={iniciarSesion}
                    regresar={regresar}
                />

            </div>

        </main>
    )
}

export default Registro