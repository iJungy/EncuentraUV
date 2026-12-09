
// Traducimos el tipo de reporte
export function mostrarTipo(tipo) {
    if (tipo === 'lost') return 'Perdido'
    if (tipo === 'found') return 'Encontrado'

    return 'No especificado'
}

// Traducimos el estado del caso
export function mostrarEstado(estado) {
    if (estado === 'open') return 'Abierto'
    if (estado === 'closed') return 'Cerrado'

    return 'No especificado'
}

// Traducimos la custodia del objeto
export function mostrarCustodia(custodia) {
    if (custodia === 'finder') return 'Persona que lo encontró'
    if (custodia === 'secretariat') return 'Secretaría'
    if (custodia === 'owner') return 'Propietario'

    return 'Sin custodia registrada'
}

// Normalizamos el texto para facilitar la búsqueda
export function normalizarTexto(texto) {
    return String(texto ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
}

// Mostramos la fecha en español
export function mostrarFecha(fecha) {
    if (!fecha) return 'Sin fecha registrada'

    const valor = new Date(fecha + 'T00:00:00')

    if (Number.isNaN(valor.getTime())) return fecha

    return valor.toLocaleDateString('es-MX')
}
