// Reportes ficticios para las pruebas del frontend
import audifonos from '../assets/objetos/audifonos.png';
import mochila from '../assets/objetos/mochila.png';
import libreta from '../assets/objetos/libreta.png';
import termo from '../assets/objetos/termo.png';
import llaves from '../assets/objetos/llaves.png';
import calculadora from '../assets/objetos/calculadora.png';

const reportes = [
    {
        id: 1,
        created_by: 1,
        kind: 'lost',
        category: 'Electrónica',
        description: 'Audífonos inalámbricos blancos con estuche.',
        date_approx: '2026-12-07',
        location_general: 'Biblioteca de la FIEE',
        case_status: 'open',
        custody_status: null,
        archived_at: null,
        created_at: '2026-12-07 10:30:00',
        images: [ { id: 1, report_id: 1, image_path: audifonos }]
    },
    {
        id: 2,
        created_by: 2,
        kind: 'found',
        category: 'Accesorios',
        description: 'Mochila negra con dos compartimentos.',
        date_approx: '2026-12-06',
        location_general: 'Pasillo de la FIEE',
        case_status: 'open',
        custody_status: 'secretariat',
        archived_at: null,
        created_at: '2026-12-06 12:00:00',
        images: [ { id: 2, report_id: 2, image_path: mochila }]
    },
    {
        id: 3,
        created_by: 3,
        kind: 'found',
        category: 'Material escolar',
        description: 'Libreta encontrada en la cafetería.',
        date_approx: '2026-12-05',
        location_general: 'Cafetería',
        case_status: 'open',
        custody_status: 'finder',
        archived_at: null,
        created_at: '2026-12-05 14:20:00',
        images: [ { id: 3, report_id: 3, image_path: libreta }]
    },
    {
        id: 4,
        created_by: 1,
        kind: 'found',
        category: 'Accesorios',
        description: 'Termo blanco de acero inoxidable.',
        date_approx: '2026-12-04',
        location_general: 'Salón de clases',
        case_status: 'closed',
        custody_status: 'owner',
        archived_at: null,
        created_at: '2026-12-04 09:15:00',
        images: [ { id: 4, report_id: 4, image_path: termo } ]
    },
    {
        id: 5,
        created_by: 2,
        kind: 'lost',
        category: 'Llaves',
        description: 'Juego de llaves.',
        date_approx: '2026-12-08',
        location_general: 'Estacionamiento',
        case_status: 'open',
        custody_status: null,
        archived_at: null,
        created_at: '2026-12-08 11:40:00',
        images: [ { id: 5, report_id: 5, image_path: llaves } ]
    },
    {
        id: 6,
        created_by: 3,
        kind: 'found',
        category: 'Material escolar',
        description: 'Calculadora científica de color negro.',
        date_approx: '2026-12-08',
        location_general: 'Laboratorio de electrónica',
        case_status: 'open',
        custody_status: 'secretariat',
        archived_at: null,
        created_at: '2026-12-08 13:00:00',
        images: [ { id: 6, report_id: 6, image_path: calculadora } ]
    }
];

export default reportes;