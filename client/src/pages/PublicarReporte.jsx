import FormularioReporte from '../components/FormularioReporte.jsx'

function PublicarReporte({ publicar, cancelar }) {

    return (
        <main className="pagina-publicar">

            <div className="encabezado-publicar">

                <h1>Publicar reporte</h1>

                <p>
                    Ayúdanos a reunir los objetos perdidos
                    con sus propietarios.
                </p>

            </div>

            <FormularioReporte
                publicar={publicar}
                cancelar={cancelar}
            />

        </main>
    )
}

export default PublicarReporte