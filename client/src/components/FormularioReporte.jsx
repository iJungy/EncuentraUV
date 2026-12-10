import { useState } from 'react'

function FormularioReporte({ publicar, cancelar }) {

    const [tipo, setTipo] = useState('lost')
    const [categoria, setCategoria] = useState('')
    const [descripcion, setDescripcion] = useState('')
    const [fecha, setFecha] = useState('')
    const [ubicacion, setUbicacion] = useState('')
    const [imagenes, setImagenes] = useState([])
    const [error, setError] = useState('')
    const [procesando, setProcesando] = useState(false)

    const categorias = [
        'Accesorios',
        'Electrónica',
        'Material escolar',
        'Documentos',
        'Ropa',
        'Otros'
    ]

    // Obtenemos la fecha actual en formato local
    const fechaActual = new Date()

    const hoy = [
        fechaActual.getFullYear(),
        String(fechaActual.getMonth() + 1).padStart(2, '0'),
        String(fechaActual.getDate()).padStart(2, '0')
    ].join('-')

    // Agregamos las fotografias seleccionadas
    async function agregarImagenes(e) {

        const archivos = Array.from(e.target.files)

        e.target.value = ''
        setError('')

        if (imagenes.length + archivos.length > 3) {
            setError('Solo puedes agregar hasta 3 fotografías.')
            return
        }

        const formatos = [
            'image/png',
            'image/jpeg',
            'image/webp'
        ]

        for (const archivo of archivos) {

            if (!formatos.includes(archivo.type)) {
                setError('Selecciona imágenes PNG, JPG o WEBP.')
                return
            }

            if (archivo.size > 5 * 1024 * 1024) {
                setError('Cada fotografía debe pesar como máximo 5 MB.')
                return
            }
        }

        try {
            const nuevasImagenes = await Promise.all(
                archivos.map(archivo =>
                    new Promise((resolve, reject) => {

                        const lector = new FileReader()

                        lector.onload = () => resolve({
                            archivo: archivo,
                            image_path: lector.result
                        })

                        lector.onerror = reject

                        lector.readAsDataURL(archivo)
                    })
                )
            )

            setImagenes(actuales => [
                ...actuales,
                ...nuevasImagenes
            ].slice(0, 3))

        } catch {
            setError('No se pudieron cargar las fotografías.')
        }
    }

    // Eliminamos una fotografia seleccionada
    function eliminarImagen(indice) {
        setImagenes(actuales =>
            actuales.filter((imagen, i) => i !== indice)
        )

        setError('')
    }

    // Validamos los datos antes de publicar
    async function enviarReporte(e) {

        e.preventDefault()
        setError('')

        if (
            !categoria ||
            !descripcion.trim() ||
            !ubicacion.trim()
        ) {
            setError('Completa los campos obligatorios.')
            return
        }

        // Verificamos que la fecha no sea futura
        if (fecha && fecha > hoy) {
            setError('La fecha no puede ser posterior al día de hoy.')
            return
        }

        const nuevoReporte = {
            kind: tipo,
            category: categoria,
            description: descripcion.trim(),
            date_approx: fecha || null,
            location_general: ubicacion.trim(),
            case_status: 'open',
            custody_status: tipo === 'found' ? 'finder' : null,
            archived_at: null,
            images: imagenes
        }

        setProcesando(true)

        try {
            const resultado = await publicar(nuevoReporte)

            if (!resultado?.ok) {
                setError(resultado?.mensaje || 'No se pudo publicar el reporte.')
            }
        } catch (error) {
            setError(error.message || 'No se pudo publicar el reporte.')
        } finally {
            setProcesando(false)
        }
    }

    return (
        <form
            className="formulario-reporte"
            onSubmit={enviarReporte}
        >

            <div className="campo-formulario">

                <label>Tipo de reporte *</label>

                <div className="opciones-tipo">

                    <button
                        type="button"
                        className={`opcion-tipo ${
                            tipo === 'lost' ? 'seleccionado' : ''
                        }`}
                        aria-pressed={tipo === 'lost'}
                        onClick={() => setTipo('lost')}
                    >
                        Perdí un objeto
                    </button>

                    <button
                        type="button"
                        className={`opcion-tipo ${
                            tipo === 'found' ? 'seleccionado' : ''
                        }`}
                        aria-pressed={tipo === 'found'}
                        onClick={() => setTipo('found')}
                    >
                        Encontré un objeto
                    </button>

                </div>

            </div>

            <div className="campo-formulario">

                <label htmlFor="categoria">
                    Categoría *
                </label>

                <select
                    id="categoria"
                    value={categoria}
                    onChange={e => setCategoria(e.target.value)}
                    required
                >
                    <option value="">
                        Selecciona una categoría
                    </option>

                    {categorias.map(opcion => (
                        <option key={opcion} value={opcion}>
                            {opcion}
                        </option>
                    ))}

                </select>

            </div>

            <div className="campo-formulario">

                <label htmlFor="descripcion">
                    Descripción del objeto *
                </label>

                <textarea
                    id="descripcion"
                    value={descripcion}
                    onChange={e => setDescripcion(e.target.value)}
                    placeholder="Describe el objeto y sus características generales..."
                    rows="4"
                    maxLength={500}
                    required
                />

            </div>

            <div className="campo-formulario">

                <label htmlFor="fecha">
                    Fecha aproximada
                </label>

                <input
                    id="fecha"
                    type="date"
                    value={fecha}
                    max={hoy}
                    onChange={e => setFecha(e.target.value)}
                />

            </div>

            <div className="campo-formulario">

                <label htmlFor="ubicacion">
                    Ubicación general *
                </label>

                <input
                    id="ubicacion"
                    type="text"
                    value={ubicacion}
                    onChange={e => setUbicacion(e.target.value)}
                    placeholder="Ej. Biblioteca de la FIEE"
                    maxLength={100}
                    required
                />

            </div>

            {tipo === 'found' && (
                <p className="aviso-reporte">
                    Al publicar, el objeto queda registrado con quien lo encontró.
                    Un moderador puede registrar su traslado a Secretaría.
                </p>
            )}

            <div className="campo-formulario">

                <label htmlFor="fotografias">
                    Fotografías del objeto
                </label>

                <div className="zona-fotografias">

                    <label
                        className="boton-agregar-foto"
                        htmlFor="fotografias"
                    >
                        + Agregar fotografías
                    </label>

                    <input
                        id="fotografias"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        multiple
                        onChange={agregarImagenes}
                        disabled={imagenes.length >= 3}
                    />

                    <p>
                        PNG, JPG o WEBP. Máximo 3 imágenes.
                    </p>

                    <p>
                        {imagenes.length} de 3 fotografías
                    </p>

                </div>

                <div className="vista-previa-fotos">

                    {imagenes.map((imagen, indice) => (
                        <div
                            className="foto-previa"
                            key={indice}
                        >
                            <img
                                src={imagen.image_path}
                                alt={`Fotografía ${indice + 1}`}
                            />

                            <button
                                type="button"
                                onClick={() => eliminarImagen(indice)}
                                aria-label={`Eliminar fotografía ${indice + 1}`}
                            >
                                ×
                            </button>

                        </div>
                    ))}

                </div>

            </div>

            <p className="aviso-reporte">
                Evita publicar información personal o
                características privadas que permitan
                comprobar la propiedad del objeto.
            </p>

            {error && (
                <p className="error-formulario" role="alert">
                    {error}
                </p>
            )}

            <div className="acciones-formulario">

                <button
                    type="submit"
                    className="boton-publicar-reporte"
                    disabled={procesando}
                >
                    {procesando ? 'Guardando…' : 'Publicar reporte'}
                </button>

                <button
                    type="button"
                    className="boton-cancelar-reporte"
                    onClick={cancelar}
                    disabled={procesando}
                >
                    Cancelar
                </button>

            </div>

        </form>
    )
}

export default FormularioReporte
