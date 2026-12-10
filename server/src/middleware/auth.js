import jwt from 'jsonwebtoken'
import db from '../db.js'

const JWT_ISSUER = 'encuentra-uv-api'

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim()

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 bytes.')
  }

  return secret
}

export function createAccessToken(userId) {
  return jwt.sign(
    { sub: String(userId) },
    getJwtSecret(),
    {
      expiresIn: '2h',
      issuer: JWT_ISSUER,
    },
  )
}

export function requireAuth(req, res, next) {
  const authorization = req.get('authorization') ?? ''
  const match = authorization.match(/^Bearer\s+(\S+)$/i)

  if (!match) {
    return res.status(401).json({
      error: {
        code: 'AUTH_REQUIRED',
        message: 'Inicia sesión para continuar.',
      },
    })
  }

  const secret = getJwtSecret()
  let payload

  try {
    payload = jwt.verify(match[1], secret, { issuer: JWT_ISSUER })
  } catch {
    return res.status(401).json({
      error: {
        code: 'INVALID_TOKEN',
        message: 'La sesión no es válida o expiró.',
      },
    })
  }

  if (typeof payload === 'string' || !payload.sub) {
    return res.status(401).json({
      error: {
        code: 'INVALID_TOKEN',
        message: 'La sesión no es válida.',
      },
    })
  }

  const userId = Number(payload.sub)

  if (!Number.isSafeInteger(userId) || userId < 1) {
    return res.status(401).json({
      error: {
        code: 'INVALID_TOKEN',
        message: 'La sesión no es válida.',
      },
    })
  }

  const user = db
    .prepare(`
      SELECT id, display_name, email, role
      FROM users
      WHERE id = ?
    `)
    .get(userId)

  if (!user) {
    return res.status(401).json({
      error: {
        code: 'USER_NOT_FOUND',
        message: 'La cuenta asociada a esta sesión ya no existe.',
      },
    })
  }

  req.user = {
    id: user.id,
    displayName: user.display_name,
    email: user.email,
    role: user.role,
  }

  next()
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: {
          code: 'AUTH_REQUIRED',
          message: 'Inicia sesión para continuar.',
        },
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'No tienes permiso para realizar esta acción.',
        },
      })
    }

    next()
  }
}