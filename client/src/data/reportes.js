
// Reportes de prueba basados en la estructura de la BD
const reportes = [
    {
        id: 1,
        created_by: 2,
        kind: 'found',
        category: 'Accesorios',
        description: 'Llavero negro de demostración',
        date_approx: '2026-12-01',
        location_general: 'Edificio de prueba',
        case_status: 'open',
        custody_status: 'finder',
        archived_at: null,
        created_at: '2026-12-01 10:00:00'
    },
    {
        id: 2,
        created_by: 2,
        kind: 'lost',
        category: 'Electrónica',
        description: 'Calculadora científica de color gris',
        date_approx: '2026-12-07',
        location_general: 'Salón 203',
        case_status: 'open',
        custody_status: null,
        archived_at: null,
        created_at: '2026-12-07 12:00:00'
    },
    {
        id: 3,
        created_by: 2,
        kind: 'found',
        category: 'Accesorios',
        description: 'Mochila negra',
        date_approx: '2026-12-07',
        location_general: 'Edificio A',
        case_status: 'open',
        custody_status: 'secretariat',
        archived_at: null,
        created_at: '2026-12-07 13:00:00'
    },
    {
        id: 4,
        created_by: 2,
        kind: 'lost',
        category: 'Documentos',
        description: 'Credencial universitaria',
        date_approx: '2026-12-06',
        location_general: 'Biblioteca',
        case_status: 'open',
        custody_status: null,
        archived_at: null,
        created_at: '2026-12-06 11:00:00'
    },
    {
        id: 5,
        created_by: 2,
        kind: 'found',
        category: 'Electrónica',
        description: 'Audífonos blancos con estuche',
        date_approx: '2026-12-05',
        location_general: 'Laboratorio de cómputo',
        case_status: 'open',
        custody_status: 'secretariat',
        archived_at: null,
        created_at: '2026-12-05 14:00:00'
    },
    {
        id: 6,
        created_by: 2,
        kind: 'found',
        category: 'Otros',
        description: 'Termo metálico verde',
        date_approx: '2026-12-04',
        location_general: 'Cafetería',
        case_status: 'closed',
        custody_status: 'owner',
        archived_at: null,
        created_at: '2026-12-04 09:00:00'
    }
]

export default reportes
