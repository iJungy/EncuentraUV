import { Router } from 'express'
import bcrypt from 'bcryptjs'
import db from '../db.js'
import { createAccessToken } from '../middleware/auth.js'

const router = Router()

function sendError(res, status, code, message) {
  return res.status(status).json({
    error: { code, message },
  })
}

function publicUser(row) {
  return {
    id: row.id,
    displayName: row.display_name,
    email: row.email,
    role: row.role,
  }
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

router.post('/register', async (req, res, next) => {
  try {
    const body = req.body ?? {}
    const displayName =
      typeof body.displayName === 'string' ? body.displayName.trim() : ''
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = body.password

    if (displayName.length < 2 || displayName.length > 80) {
      return sendError(
        res,
        400,
        'INVALID_NAME',
        'El nombre debe tener entre 2 y 80 caracteres.',
      )
    }

    if (!validEmail(email) || email.length > 254) {
      return sendError(res, 400, 'INVALID_EMAIL', 'El correo no es válido.')
    }

    if (
      typeof password !== 'string' ||
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return sendError(
        res,
        400,
        'INVALID_PASSWORD',
        'La contraseña debe tener al menos 8 caracteres y no exceder 72 bytes.',
      )
    }

    const passwordHash = await bcrypt.hash(password, 10)

    let result

    try {
      result = db
        .prepare(`
          INSERT INTO users (display_name, email, password_hash, role)
          VALUES (?, ?, ?, 'student')
        `)
        .run(displayName, email, passwordHash)
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return sendError(
          res,
          409,
          'EMAIL_ALREADY_REGISTERED',
          'Ya existe una cuenta con ese correo.',
        )
      }

      throw error
    }

    const user = db
      .prepare(`
        SELECT id, display_name, email, role
        FROM users
        WHERE id = ?
      `)
      .get(result.lastInsertRowid)

    return res.status(201).json({
      data: {
        token: createAccessToken(user.id),
        user: publicUser(user),
      },
    })
  } catch (error) {
    next(error)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const body = req.body ?? {}
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = body.password

    if (!email || typeof password !== 'string') {
      return sendError(
        res,
        400,
        'MISSING_CREDENTIALS',
        'Escribe tu correo y contraseña.',
      )
    }

    const user = db
      .prepare(`
        SELECT id, display_name, email, password_hash, role
        FROM users
        WHERE email = ?
      `)
      .get(email)

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return sendError(
        res,
        401,
        'INVALID_CREDENTIALS',
        'El correo o la contraseña no coinciden.',
      )
    }

    return res.json({
      data: {
        token: createAccessToken(user.id),
        user: publicUser(user),
      },
    })
  } catch (error) {
    next(error)
  }
})

export default router