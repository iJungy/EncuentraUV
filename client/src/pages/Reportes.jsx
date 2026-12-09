import { useState } from 'react'
import TarjetaReporte from '../components/TarjetaReporte.jsx'
import FiltrosReportes from '../components/FiltrosReportes.jsx'
import DetalleReporte from '../components/DetalleReporte.jsx'
import { normalizarTexto } from '../utils/reportes.js'

function Reportes({ reportes }) {

    const [busqueda, setBusqueda] = useState('')
    const [tipo, setTipo] = useState('todos')
    const [categoria, setCategoria] = useState('todas')
    const [estado, setEstado] = useState('todos')
    const [seleccionado, setSeleccionado] = useState(null)

    // Excluimos los reportes archivados
    const reportesVisibles = reportes.filter(
        (reporte) => reporte.archived_at === null
    )

    // Obtenemos las categorias sin repetirlas
    const categorias = [
        ...new Set(
            reportesVisibles.map((reporte) => reporte.category)
        )
    ].sort()

    const texto = normalizarTexto(busqueda)

    // Aplicamos los filtros seleccionados
    const reportesFiltrados = reportesVisibles.filter((reporte) => {

        const coincideBusqueda =
            normalizarTexto(reporte.description).includes(texto) ||
            normalizarTexto(reporte.category).includes(texto) ||
            normalizarTexto(reporte.location_general).includes(texto)

        const coincideTipo =
            tipo === 'todos' || reporte.kind === tipo

        const coincideCategoria =
            categoria === 'todas' || reporte.category === categoria

        const coincideEstado =
            estado === 'todos' || reporte.case_status === estado

        return coincideBusqueda &&
            coincideTipo &&
            coincideCategoria &&
            coincideEstado
    })

    // Mostramos el objeto seleccionado
    if (seleccionado) {
        return (
            <DetalleReporte
                key={seleccionado.id}
                reporte={seleccionado}
                regresar={() => setSeleccionado(null)}
            />
        )
    }

    return (
        <main className="pagina-reportes">

            <h1>Explorar reportes</h1>

            <p className="subtitulo-reportes">
                Consulta los objetos perdidos y encontrados
                dentro de nuestra comunidad universitaria.
            </p>

            <FiltrosReportes
                busqueda={busqueda}
                setBusqueda={setBusqueda}
                tipo={tipo}
                setTipo={setTipo}
                categoria={categoria}
                setCategoria={setCategoria}
                estado={estado}
                setEstado={setEstado}
                categorias={categorias}
            />

            <p className="cantidad-reportes">
                {reportesFiltrados.length} reportes encontrados
            </p>

            {reportesFiltrados.length === 0 ? (
                <div className="sin-resultados">
                    <h3>No encontramos objetos</h3>
                    <p>Intenta realizar otra búsqueda.</p>
                </div>
            ) : (
                <div className="lista-reportes">
                    {reportesFiltrados.map((reporte) => (
                        <TarjetaReporte
                            key={reporte.id}
                            reporte={reporte}
                            verDetalle={setSeleccionado}
                        />
                    ))}
                </div>
            )}

        </main>
    )
}

export default Reportes