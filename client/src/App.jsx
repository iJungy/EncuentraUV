import { useState } from 'react'
import Encabezado from './components/Encabezado.jsx'
import PiePagina from './components/PiePagina.jsx'
import Inicio from './pages/Inicio.jsx'
import Reportes from './pages/Reportes.jsx'
import PublicarReporte from './pages/PublicarReporte.jsx'
import reportes from './data/reportes.js'
import './App.css'

function App() {

    const [vista, setVista] = useState('inicio')
    const [listaReportes, setListaReportes] = useState(reportes)

    // Registramos un nuevo reporte
    function publicarReporte(datosReporte) {

        const nuevoReporte = {
            ...datosReporte,
            id: Date.now(),
            created_by: 1,
            created_at: new Date().toISOString()
        }

        // Agregamos el reporte al inicio de la lista
        setListaReportes(actuales => [
            nuevoReporte,
            ...actuales
        ])

        // Regresamos al listado de reportes
        setVista('reportes')
    }

    return (
        <div className="app">

            <Encabezado
                vista={vista}
                cambiarVista={setVista}
            />

            <div className="contenido">

                {vista === 'inicio' && (
                    <Inicio cambiarVista={setVista} />
                )}

                {vista === 'reportes' && (
                    <Reportes reportes={listaReportes} />
                )}

                {vista === 'misReportes' && (
                    <h2>Mis reportes</h2>
                )}

                {vista === 'publicar' && (
                    <PublicarReporte
                        publicar={publicarReporte}
                        cancelar={() => setVista('inicio')}
                    />
                )}

                {vista === 'login' && (
                    <h2>Iniciar sesión</h2>
                )}

            </div>

            <PiePagina />

        </div>
    )
}

export default App