import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { fileURLToPath } from 'node:url'
import authRoutes from './routes/auth_routes.js'
import { getJwtSecret } from './middleware/auth.js'
import reportsRoutes from './routes/reports.js'
import claimsRoutes from './routes/claim_routes.js'
import custodyRoutes from './routes/custody_routes.js'

getJwtSecret()

const app = express()
const port = Number(process.env.PORT ?? 3000)
const uploadsDirectory = fileURLToPath(new URL('../data/uploads/', import.meta.url))
const clientOrigin =
  process.env.CLIENT_ORIGIN ?? 'http://localhost:5173'

app.use(cors({
  origin: clientOrigin,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

app.use(express.json({ limit: '21mb' }))
app.use('/api/uploads', express.static(uploadsDirectory, { index: false }))

app.get('/api/health', (_req, res) => {
  res.json({
    data: {
      status: 'ok',
      service: 'EncuentraUV API',
    },
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/reports', reportsRoutes)
app.use('/api', claimsRoutes)
app.use('/api', custodyRoutes)
app.use((_req, res) => {
  res.status(404).json({
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: 'La ruta solicitada no existe.',
    },
  })
})

app.use((error, _req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  console.error(error)

  const status =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 500
      ? error.status
      : 500

  res.status(status).json({
    error: {
      code: status < 500 ? 'INVALID_REQUEST' : 'INTERNAL_ERROR',
      message:
        status < 500
          ? 'La solicitud no es válida.'
          : 'Ocurrió un error interno.',
    },
  })
})

app.listen(port, '127.0.0.1', () => {
  console.log(`EncuentraUV API disponible en http://localhost:${port}`)
})
