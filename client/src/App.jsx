
import { useState } from 'react'
import Encabezado from './components/Encabezado.jsx'
import PiePagina from './components/PiePagina.jsx'
import Inicio from './pages/Inicio.jsx'
import Reportes from './pages/Reportes.jsx'
import './App.css'

function App() {
    const [vista, setVista] = useState('inicio')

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
                    <Reportes />
                )}

                {vista === 'misReportes' && (
                    <h2>Mis reportes</h2>
                )}

                {vista === 'publicar' && (
                    <h2>Publicar reporte</h2>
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
