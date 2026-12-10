# EncuentraUV: servidor

API REST para gestionar reportes de objetos perdidos o encontrados, reclamaciones, moderación y movimientos de custodia.

## Requisitos

- Node.js 20 o posterior
- npm

## Configuración local

Desde la raíz del proyecto, abre PowerShell y ejecuta:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edita `server/.env` antes de iniciar el servidor:

- `JWT_SECRET` debe tener al menos 32 bytes.
- Configura los nombres, correos y contraseñas locales para la cuenta moderadora y la cuenta estudiante de demostración.
- No publiques `server/.env` ni uses estas credenciales fuera del entorno local.

Prepara las cuentas y el reporte de demostración:

```powershell
npm run seed
```

Inicia la API:

```powershell
npm run dev
```

La API estará en `http://localhost:3000`. Comprueba que inició correctamente en `http://localhost:3000/api/health`.

## Comandos

| Comando | Uso |
| --- | --- |
| `npm run dev` | Inicia el servidor con reinicio automático |
| `npm start` | Inicia el servidor |
| `npm run seed` | Prepara las cuentas y los datos de demostración |
| `npm test` | Ejecuta las pruebas automatizadas |

Las pruebas usan una base de datos temporal y no modifican la base local del proyecto.

## Autenticación y permisos

El registro público crea cuentas de estudiante. Para las operaciones protegidas, inicia sesión y envía el token así:

```http
Authorization: Bearer <token>
```

La cuenta moderadora se prepara con las variables `DEMO_MODERATOR_*` al ejecutar `npm run seed`. No se obtiene el permiso de moderador seleccionándolo durante el registro.

## Rutas principales

| Método | Ruta | Acceso |
| --- | --- | --- |
| `GET` | `/api/health` | Público |
| `POST` | `/api/auth/register` | Público |
| `POST` | `/api/auth/login` | Público |
| `GET` | `/api/reports` | Cuenta autenticada |
| `POST` | `/api/reports` | Cuenta autenticada |
| `GET` | `/api/reports/:id` | Cuenta autenticada |
| `PATCH` | `/api/reports/:id` | Propietario del reporte o moderador |
| `DELETE` | `/api/reports/:id` | Propietario del reporte o moderador |
| `POST` | `/api/reports/:reportId/claims` | Estudiante |
| `GET` | `/api/claims/mine` | Estudiante |
| `GET` | `/api/moderation/claims?status=pending` | Moderador |
| `PATCH` | `/api/claims/:claimId/decision` | Moderador |
| `GET` | `/api/reports/:reportId/history` | Cuenta autenticada |
| `POST` | `/api/reports/:reportId/custody-events` | Moderador |

La lista de reportes admite los filtros `kind`, `category`, `caseStatus`, `custodyStatus`, `q`, `page` y `limit`. El límite máximo por página es 50.

## Flujo de custodia

Un moderador puede registrar `transfer_to_secretariat`. El caso continúa abierto y el objeto queda bajo custodia de Secretaría, por lo que aún puede recibir reclamaciones.

Después de aprobar una reclamación, el moderador puede registrar `delivery_to_owner`. La API cierra el caso y conserva el traslado y la entrega en el historial del objeto.