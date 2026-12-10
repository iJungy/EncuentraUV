# EncuentraUV

Aplicación local de objetos perdidos y encontrados para la comunidad UV. El cliente React consulta la API Express. Cuentas, reportes, reclamaciones y movimientos de custodia se guardan en SQLite; los archivos de imagen se guardan en `server/data/uploads`.

## Requisitos

- Node.js 20 o posterior
- npm

## Preparar el servidor

En una terminal de PowerShell, configura e inicia la API:

```powershell
cd server
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Revisa `server/.env` y confirma estos valores para el desarrollo local:

- `PORT=3000`
- `CLIENT_ORIGIN=http://localhost:5173`
- `JWT_SECRET` con al menos 32 bytes.
- Completa las variables `DEMO_MODERATOR_*` y `DEMO_STUDENT_*` con cuentas locales de prueba.

Prepara las cuentas de demostración y un reporte inicial:

```powershell
npm run seed
npm run dev
```

La API queda en `http://localhost:3000`. Puedes comprobarla en `http://localhost:3000/api/health`.

## Iniciar el cliente

Abre una segunda terminal de PowerShell desde la carpeta del proyecto:

```powershell
cd client
npm install
npm run dev
```

Abre `http://localhost:5173`. Vite reenvía las solicitudes `/api` al servidor en el puerto 3000. Si cambias ese puerto, actualiza `VITE_API_PROXY_TARGET` en `client/.env` usando `client/.env.example` como referencia.

El registro desde la interfaz crea cuentas de estudiante. La cuenta moderadora se crea con las variables `DEMO_MODERATOR_*` al ejecutar `npm run seed`; consulta esos valores en tu `server/.env` para iniciar sesión.

## Comandos

Los comandos de servidor se ejecutan desde `server`; los del cliente, desde `client`.

| Carpeta | Comando | Uso |
| --- | --- | --- |
| `server` | `npm run dev` | Inicia la API con reinicio automático |
| `server` | `npm start` | Inicia la API |
| `server` | `npm run seed` | Prepara las cuentas y el reporte de demostración |
| `server` | `npm test` | Ejecuta las pruebas automatizadas |
| `client` | `npm run dev` | Inicia la interfaz de desarrollo |
| `client` | `npm run build` | Genera la versión de producción |
| `client` | `npm run lint` | Revisa el código del cliente |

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
