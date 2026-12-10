import FormularioLogin from '../components/FormularioLogin.jsx'

function Login({ iniciarSesion, registrar, regresar }) {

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

                    <h2>¡Bienvenido de nuevo!</h2>

                    <p>
                        Inicia sesión para acceder a nuestra
                        comunidad de objetos perdidos y encontrados.
                    </p>

                </div>

                <FormularioLogin
                    iniciarSesion={iniciarSesion}
                    registrar={registrar}
                    regresar={regresar}
                />

            </div>

        </main>
    )
}

export default Login