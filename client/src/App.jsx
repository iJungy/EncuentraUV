import { useState } from 'react'
import Encabezado from './components/Encabezado.jsx'
import PiePagina from './components/PiePagina.jsx'
import Inicio from './pages/Inicio.jsx'
import Reportes from './pages/Reportes.jsx'
import PublicarReporte from './pages/PublicarReporte.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import reportes from './data/reportes.js'
import './App.css'

// Cuentas ficticias para pruebas locales
const usuariosPrueba = [
    {
        id: 1,
        display_name: 'Estudiante de prueba',
        email: 'zs00000001@estudiantes.uv.mx',
        password: 'Prueba123',
        role: 'student'
    },
    {
        id: 2,
        display_name: 'Moderador de prueba',
        email: 'moderador@uv.mx',
        password: 'Prueba123',
        role: 'moderator'
    }
]

function App() {

    const [vista, setVista] = useState('inicio')
    const [listaReportes, setListaReportes] = useState(reportes)
    const [listaUsuarios, setListaUsuarios] = useState(usuariosPrueba)
    const [usuario, setUsuario] = useState(null)
    const [vistaPendiente, setVistaPendiente] = useState(null)

    // Controlamos el acceso a las diferentes paginas
    function cambiarVista(nuevaVista) {

        const vistasProtegidas = [
            'reportes',
            'misReportes',
            'publicar',
            'moderador'
        ]

        if (!usuario && vistasProtegidas.includes(nuevaVista)) {

            setVistaPendiente(nuevaVista)
            setVista('login')
            return
        }

        // Solo los moderadores pueden acceder a su panel
        if (
            nuevaVista === 'moderador' &&
            usuario?.role !== 'moderator'
        ) {
            setVista('inicio')
            return
        }

        // Evitamos abrir el login o registro con una sesion activa
        if (
            usuario &&
            (nuevaVista === 'login' || nuevaVista === 'registro')
        ) {
            setVista('inicio')
            return
        }

        setVista(nuevaVista)
    }

    // Simulamos el inicio de sesion
    function iniciarSesion(datos) {

        const usuarioEncontrado = listaUsuarios.find(
            cuenta =>
                cuenta.email === datos.email &&
                cuenta.password === datos.password
        )

        if (!usuarioEncontrado) {
            return {
                ok: false,
                mensaje: 'El correo o la contraseña son incorrectos.'
            }
        }

        // Conservamos los datos del usuario sin su contraseña
        const usuarioActivo = {
            id: usuarioEncontrado.id,
            display_name: usuarioEncontrado.display_name,
            email: usuarioEncontrado.email,
            role: usuarioEncontrado.role
        }

        setUsuario(usuarioActivo)

        let destino = vistaPendiente || 'inicio'

        if (
            destino === 'moderador' &&
            usuarioActivo.role !== 'moderator'
        ) {
            destino = 'inicio'
        }

        setVista(destino)
        setVistaPendiente(null)

        return { ok: true }
    }

    // Simulamos el registro de un nuevo estudiante
    function registrarUsuario(datos) {

        const correo = datos.email.trim().toLowerCase()

        const correoInstitucional =
            /^zs\d{8}@estudiantes\.uv\.mx$/

        if (!correoInstitucional.test(correo)) {
            return {
                ok: false,
                mensaje: 'Ingresa un correo institucional de estudiante.'
            }
        }

        // Verificamos que el correo no este registrado
        const correoExistente = listaUsuarios.some(
            cuenta => cuenta.email === correo
        )

        if (correoExistente) {
            return {
                ok: false,
                mensaje: 'Este correo ya está registrado.'
            }
        }

        const nuevoUsuario = {
            id: Date.now(),
            display_name: datos.display_name.trim(),
            email: correo,
            password: datos.password,
            role: 'student'
        }

        setListaUsuarios(actuales => [
            ...actuales,
            nuevoUsuario
        ])

        setVista('login')

        return { ok: true }
    }

    // Cerramos la sesion del usuario
    function cerrarSesion() {

        setUsuario(null)
        setVistaPendiente(null)
        setVista('inicio')
    }

    // Regresamos a la pagina de inicio
    function regresarInicio() {

        setVistaPendiente(null)
        setVista('inicio')
    }

    // Registramos un nuevo reporte
    function publicarReporte(datosReporte) {

        if (!usuario) {
            cambiarVista('publicar')
            return
        }

        const nuevoReporte = {
            ...datosReporte,
            id: Date.now(),
            created_by: usuario.id,
            created_at: new Date().toISOString()
        }

        setListaReportes(actuales => [
            nuevoReporte,
            ...actuales
        ])

        setVista('reportes')
    }

    return (
        <div className="app">

            <Encabezado
                vista={vista}
                cambiarVista={cambiarVista}
                usuario={usuario}
                cerrarSesion={cerrarSesion}
            />

            <div className="contenido">

                {vista === 'inicio' && (
                    <Inicio
                        cambiarVista={cambiarVista}
                    />
                )}

                {vista === 'login' && !usuario && (
                    <Login
                        iniciarSesion={iniciarSesion}
                        registrar={() => cambiarVista('registro')}
                        regresar={regresarInicio}
                    />
                )}

                {vista === 'registro' && !usuario && (
                    <Registro
                        registrarUsuario={registrarUsuario}
                        iniciarSesion={() => cambiarVista('login')}
                        regresar={regresarInicio}
                    />
                )}

                {vista === 'reportes' && usuario && (
                    <Reportes
                        reportes={listaReportes}
                    />
                )}

                {vista === 'misReportes' && usuario && (
                    <h2>Mis reportes</h2>
                )}

                {vista === 'publicar' && usuario && (
                    <PublicarReporte
                        publicar={publicarReporte}
                        cancelar={regresarInicio}
                    />
                )}

                {vista === 'moderador' &&
                    usuario?.role === 'moderator' && (
                        <h2>Panel del moderador</h2>
                    )
                }

            </div>

            <PiePagina />

        </div>
    )
}

export default App