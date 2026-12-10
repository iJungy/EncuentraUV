
function FiltrosReportes({
    busqueda,
    setBusqueda,
    tipo,
    setTipo,
    categoria,
    setCategoria,
    estado,
    setEstado,
    categorias
}) {
    function limpiarFiltros() {
        setBusqueda('')
        setTipo('todos')
        setCategoria('todas')
        setEstado('todos')
    }

    return (
        <div className="filtros-reportes">

            <div className="campo-busqueda">
                <label htmlFor="busqueda">Buscar objeto</label>

                <input
                    id="busqueda"
                    type="search"
                    placeholder="¿Qué objeto estás buscando?"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>

            <div className="campo-filtro">
                <label htmlFor="tipo">Tipo de reporte</label>

                <select
                    id="tipo"
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                >
                    <option value="todos">Todos</option>
                    <option value="lost">Perdidos</option>
                    <option value="found">Encontrados</option>
                </select>
            </div>

            <div className="campo-filtro">
                <label htmlFor="categoria">Categoría</label>

                <select
                    id="categoria"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                >
                    <option value="todas">Todas</option>

                    {categorias.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>
            </div>

            <div className="campo-filtro">
                <label htmlFor="estado">Estado del caso</label>

                <select
                    id="estado"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                >
                    <option value="todos">Todos</option>
                    <option value="open">Abiertos</option>
                    <option value="closed">Cerrados</option>
                </select>
            </div>

            <button
                className="boton-limpiar"
                onClick={limpiarFiltros}
            >
                Limpiar filtros
            </button>

        </div>
    )
}

export default FiltrosReportes
