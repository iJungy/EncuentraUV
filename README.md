# EncuentraUV

Aplicación local de objetos perdidos y encontrados para la comunidad UV. El cliente React consulta la API Express. Cuentas, reportes, reclamaciones y movimientos de custodia se guardan en SQLite; los archivos de imagen se guardan en `server/data/uploads`.

## Objetivo y usuarios

EncuentraUV ayuda a estudiantes a reportar objetos perdidos o encontrados, buscar coincidencias y solicitar la devolución de un objeto encontrado. Las personas moderadoras revisan reclamaciones y registran los cambios de custodia.

## Equipo y aportaciones

| Integrante | Funcionalidad desarrollada para explicar |
| --- | --- |
| Wendy Roman Camarillo | Encuestas y recopilación de datos, enlace de comunicación con Secretaría por su servicio, pruebas, integración, documentación y despliegue. |
| Ana Karen Jacqueline Castella Bencomet | Interfaz React, navegación y experiencia de usuario; comparte con Julian el modelo de datos, la persistencia y la autenticación/autorización. |
| Julian Ramos García | API REST, rutas y reglas de negocio; comparte con Ana Karen el modelo de datos, la persistencia y la autenticación/autorización. |
| Jonathan García López | Aportación final por confirmar. La propuesta preliminar lo asignaba al modelo de datos y la autenticación, ahora declarados como trabajo compartido entre Ana Karen y Julian. |

## Validación breve de la necesidad

El equipo indica que realizó una encuesta a estudiantes y que Wendy Roman Camarillo, quien presta su servicio en Secretaría, apoyó como enlace y en la recopilación de datos. Las gráficas adjuntas representan 50 respuestas por pregunta. En ellas se observan estos patrones descriptivos: 76 % reporta haber perdido algún objeto y 76 % haber encontrado uno; entre las dificultades aparecen publicaciones difíciles de localizar en WhatsApp (68 %) o en mensajes anteriores (64 %), y no saber si un objeto fue trasladado a Secretaría (54 %). Además, 92 % califica la utilidad esperada de la plataforma con 4 o 5 de 5, y 94 % señala que usaría filtros de búsqueda.

Estos porcentajes describen lo que muestran las gráficas, pero aún no se atribuyen como resultados empíricos confirmados: cada una está titulada **“Distribución hipotética de respuestas”** y la propuesta original marcaba la validación como pendiente. El archivo tampoco indica fecha, medio de distribución o selección de participantes. El equipo debe confirmar si corresponden a respuestas efectivamente recopiladas y corregir las etiquetas si son datos reales. Wendy fue el enlace del equipo por su servicio en Secretaría; los documentos no registran una validación formal del procedimiento por una persona autorizada de esa área, por lo que queda como limitación por confirmar.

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

La estructura de SQLite está en `server/data/schema.sql`. La base local se crea en `server/data/encuentra.sqlite` al iniciar el servidor; `npm run seed` agrega las cuentas y el reporte de demostración. Las fotografías cargadas se guardan bajo `server/data/uploads`.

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

El registro público siempre crea una cuenta de estudiante: el servidor ignora cualquier intento de enviar otro rol. La regla propuesta asigna la autorización a la persona responsable designada de Secretaría o Coordinación; el administrador técnico solo provisiona el rol moderador después de recibir esa autorización. Wendy es el enlace de comunicación del equipo; no se le atribuye autoridad para autorizar cuentas por el solo hecho de prestar su servicio ahí. La identidad de la persona autorizadora y el procedimiento deben confirmarse con la institución.

En la demostración local, el rol moderador se provisiona mediante las variables `DEMO_MODERATOR_*` y `npm run seed`. No hay una pantalla para autoasignarse ese permiso ni una integración institucional para validar identidades.

## Criterio de aceptación: publicar un reporte

Un reporte se acepta cuando una persona autenticada selecciona tipo, completa categoría (máximo 60 caracteres), descripción (máximo 500) y ubicación (máximo 100); puede omitir la fecha, pero si la captura no puede ser inválida ni futura. Se permiten hasta tres imágenes PNG, JPG o WEBP de máximo 5 MB cada una. Al guardar, la API responde con HTTP 201, el reporte y las rutas de sus imágenes quedan persistidos y la publicación aparece en la lista incluso después de volver a cargar la aplicación. Si faltan campos, la fecha es inválida o futura, o un archivo no cumple las reglas, el formulario impide publicar y muestra un error; la API valida los campos requeridos, el formato de fecha y las imágenes antes de crear el reporte.

## Rutas principales

| Método | Ruta | Acceso |
| --- | --- | --- |
| `GET` | `/api/health` | Público |
| `POST` | `/api/auth/register` | Público |
| `POST` | `/api/auth/login` | Público |
| `GET` | `/api/reports` | Cuenta autenticada |
| `GET` | `/api/reports?includeArchived=true` | Moderador |
| `POST` | `/api/reports` | Cuenta autenticada |
| `GET` | `/api/reports/:id` | Cuenta autenticada |
| `PATCH` | `/api/reports/:id` | Propietario del reporte o moderador |
| `DELETE` | `/api/reports/:id` | Propietario del reporte o moderador |
| `PATCH` | `/api/reports/:id/archive` | Moderador; archivar o restaurar |
| `POST` | `/api/reports/:reportId/claims` | Estudiante |
| `GET` | `/api/claims/mine` | Estudiante |
| `GET` | `/api/moderation/claims?status=pending` | Moderador; acepta también `approved` o `rejected` |
| `PATCH` | `/api/claims/:claimId/decision` | Moderador |
| `GET` | `/api/reports/:reportId/history` | Cuenta autenticada |
| `POST` | `/api/reports/:reportId/custody-events` | Moderador |
| `GET` | `/api/custody-events` | Moderador |
| `GET` | `/api/uploads/:filename` | Imagen del reporte |

La lista de reportes admite los filtros `kind`, `category`, `caseStatus`, `custodyStatus`, `q`, `page` y `limit`. El límite máximo por página es 50.

## Flujo de custodia

Un moderador puede registrar `transfer_to_secretariat`. El caso continúa abierto y el objeto queda bajo custodia de Secretaría, por lo que aún puede recibir reclamaciones.

Después de aprobar una reclamación, el moderador puede registrar `delivery_to_owner`. La API cierra el caso y conserva el traslado y la entrega en el historial del objeto.

**Criterio de aceptación de custodia:** dado un reporte encontrado y abierto que está con quien lo encontró, cuando el moderador registra el traslado, la API agrega `transfer_to_secretariat`, cambia la custodia a Secretaría y mantiene el caso abierto. El objeto sigue reclamable. Tras aprobar una reclamación, la entrega agrega un segundo evento `delivery_to_owner`, cambia la custodia a propietario y cierra el caso, sin borrar el traslado anterior.

### Demostración con datos ficticios

1. Ejecuta `npm run seed`. El reporte ficticio lo crea la cuenta moderadora, para que el estudiante de prueba pueda reclamarlo. Entra con la cuenta de moderación configurada en `server/.env`.
2. En **Panel del moderador → Custodia**, busca **Llavero negro de demostración** y registra **Traslado a Secretaría** con una observación.
3. Comprueba que el resultado muestra **Custodia: Secretaría** y **Caso: abierto**. El traslado es un evento `transfer_to_secretariat`; no es una devolución.
4. Para demostrar la entrega posterior, inicia sesión con la cuenta `DEMO_STUDENT_*`, presenta una reclamación y apruébala desde moderación.
5. Registra **Entrega al propietario** y abre el historial: deben aparecer los dos eventos del mismo reporte. La entrega cambia la custodia a propietario y cierra el caso.

La aplicación conserva los movimientos como historial inmutable. El archivado es lógico y no elimina físicamente los reportes que tienen reclamaciones o eventos asociados.

## Limitaciones y uso de IA

- No hay inicio de sesión institucional ni verificación automática de que una persona pertenezca a la UV.
- El rol moderador se configura para demostración; no existe un flujo real de solicitud y aprobación dentro de la aplicación.
- La encuesta requiere confirmar si sus gráficas tituladas como hipotéticas son datos reales o ejemplos, completar el método/fecha de recopilación y documentar cualquier validación institucional pendiente.
- Falta confirmar la aportación final de Jonathan García López para que las responsabilidades del README reflejen el reparto vigente.
- Las imágenes y la base SQLite se guardan localmente; el prototipo no las respalda en un servicio remoto.
- Se utilizó IA como apoyo para integrar el cliente con la API y preparar documentación y bocetos. El equipo debe revisar los cambios y poder explicar las funcionalidades que presente.
