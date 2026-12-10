import { Router } from 'express'
import db from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

const reportColumns = `
  id,
  created_by,
  kind,
  category,
  description,
  date_approx,
  location_general,
  case_status,
  custody_status,
  archived_at,
  created_at,
  EXISTS (
    SELECT 1
    FROM claims c
    WHERE c.report_id = reports.id
      AND c.status = 'approved'
  ) AS has_approved_claim
`

function sendError(res, status, code, message) {
  return res.status(status).json({
    error: { code, message },
  })
}

function reportForClient(row) {
  return {
    id: row.id,
    kind: row.kind,
    category: row.category,
    description: row.description,
    dateApprox: row.date_approx,
    locationGeneral: row.location_general,
    caseStatus: row.case_status,
    custodyStatus: row.custody_status,
    createdAt: row.created_at,
    canClaim: row.kind === 'found' && row.case_status === 'open' && row.custody_status !== 'owner' && !row.has_approved_claim,
  }
}

function getReport(id) {
  return db
    .prepare(`
      SELECT ${reportColumns}
      FROM reports
      WHERE id = ? AND archived_at IS NULL
    `)
    .get(id)
}

function parseId(value) {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return null

  const text = value.trim()
  if (!text || text.length > maxLength) return null

  return text
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}

function canManageReport(report, user) {
  return user.role === 'moderator' || report.created_by === user.id
}

function hasWorkflowRecords(reportId) {
  return db
    .prepare(`
      SELECT
        EXISTS (
          SELECT 1 FROM claims WHERE report_id = ?
        ) AS has_claims,
        EXISTS (
          SELECT 1 FROM custody_events WHERE report_id = ?
        ) AS has_events
    `)
    .get(reportId)
}

// Listar y filtrar reportes
router.get('/', (req, res) => {
  const conditions = ['archived_at IS NULL']
  const values = []

  const { kind, category, caseStatus, custodyStatus, q } = req.query

  if (kind !== undefined) {
    if (
      typeof kind !== 'string' ||
      !['lost', 'found'].includes(kind)
    ) {
      return sendError(res, 400, 'INVALID_KIND', 'El tipo no es válido.')
    }

    conditions.push('kind = ?')
    values.push(kind)
  }

  if (caseStatus !== undefined) {
    if (
      typeof caseStatus !== 'string' ||
      !['open', 'closed'].includes(caseStatus)
    ) {
      return sendError(
        res,
        400,
        'INVALID_CASE_STATUS',
        'El estado del caso no es válido.',
      )
    }

    conditions.push('case_status = ?')
    values.push(caseStatus)
  }

  if (custodyStatus !== undefined) {
    if (
      typeof custodyStatus !== 'string' ||
      !['finder', 'secretariat', 'owner'].includes(custodyStatus)
    ) {
      return sendError(
        res,
        400,
        'INVALID_CUSTODY_STATUS',
        'El estado de custodia no es válido.',
      )
    }

    conditions.push('custody_status = ?')
    values.push(custodyStatus)
  }

  if (category !== undefined) {
    if (
      typeof category !== 'string' ||
      category.length > 60
    ) {
      return sendError(
        res,
        400,
        'INVALID_CATEGORY',
        'La categoría no es válida.',
      )
    }

    conditions.push('category = ?')
    values.push(category)
  }

  if (q !== undefined) {
    if (typeof q !== 'string' || q.trim().length > 100) {
      return sendError(res, 400, 'INVALID_SEARCH', 'La búsqueda no es válida.')
    }

    const search = `%${q.trim()}%`
    conditions.push(`
      (
        description LIKE ? COLLATE NOCASE
        OR category LIKE ? COLLATE NOCASE
        OR location_general LIKE ? COLLATE NOCASE
      )
    `)
    values.push(search, search, search)
  }

  const pageValue = req.query.page ?? '1'
  const limitValue = req.query.limit ?? '20'
  const page = Number(pageValue)
  const limit = Number(limitValue)

  if (
    typeof pageValue !== 'string' ||
    !Number.isSafeInteger(page) ||
    page < 1 ||
    typeof limitValue !== 'string' ||
    !Number.isSafeInteger(limit) ||
    limit < 1
  ) {
    return sendError(
      res,
      400,
      'INVALID_PAGINATION',
      'La página o el límite no son válidos.',
    )
  }

  const pageSize = Math.min(limit, 50)
  const offset = (page - 1) * pageSize

  if (!Number.isSafeInteger(offset)) {
    return sendError(
      res,
      400,
      'INVALID_PAGINATION',
      'La página o el límite no son válidos.',
    )
  }

  const rows = db
    .prepare(`
      SELECT ${reportColumns}
      FROM reports
      WHERE ${conditions.join(' AND ')}
      ORDER BY created_at DESC, id DESC
      LIMIT ? OFFSET ?
    `)
    .all(...values, pageSize, offset)

  return res.json({
    data: rows.map(reportForClient),
    pagination: {
      page,
      pageSize,
    },
  })
})

// Consultar un reporte
router.get('/:id', (req, res) => {
  const id = parseId(req.params.id)

  if (!id) {
    return sendError(res, 400, 'INVALID_ID', 'El identificador no es válido.')
  }

  const report = getReport(id)

  if (!report) {
    return sendError(res, 404, 'REPORT_NOT_FOUND', 'No se encontró el reporte.')
  }

  return res.json({ data: reportForClient(report) })
})

// Crear un reporte
router.post('/', (req, res, next) => {
  try {
    const body = req.body ?? {}
    const kind = body.kind
    const category = cleanText(body.category, 60)
    const description = cleanText(body.description, 500)
    const locationGeneral = cleanText(body.locationGeneral, 100)

    if (!['lost', 'found'].includes(kind)) {
      return sendError(res, 400, 'INVALID_KIND', 'El tipo no es válido.')
    }

    if (!category || !description || !locationGeneral) {
      return sendError(
        res,
        400,
        'MISSING_FIELDS',
        'Completa categoría, descripción y ubicación general.',
      )
    }

    let dateApprox = null

    if (body.dateApprox !== undefined && body.dateApprox !== '') {
      if (!isValidDate(body.dateApprox)) {
        return sendError(
          res,
          400,
          'INVALID_DATE',
          'La fecha debe tener formato AAAA-MM-DD.',
        )
      }

      dateApprox = body.dateApprox
    }

    const custodyStatus = kind === 'found' ? 'finder' : null

    const result = db
      .prepare(`
        INSERT INTO reports (
          created_by,
          kind,
          category,
          description,
          date_approx,
          location_general,
          custody_status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        req.user.id,
        kind,
        category,
        description,
        dateApprox,
        locationGeneral,
        custodyStatus,
      )

    const report = getReport(result.lastInsertRowid)

    return res.status(201).json({
      data: reportForClient(report),
    })
  } catch (error) {
    return next(error)
  }
})

// Editar datos descriptivos del reporte; nunca cambia la custodia o el caso
router.patch('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id)

    if (!id) {
      return sendError(res, 400, 'INVALID_ID', 'El identificador no es válido.')
    }

    const report = getReport(id)

    if (!report) {
      return sendError(res, 404, 'REPORT_NOT_FOUND', 'No se encontró el reporte.')
    }

    if (!canManageReport(report, req.user)) {
      return sendError(res, 403, 'FORBIDDEN', 'No puedes editar este reporte.')
    }

    if (report.case_status !== 'open') {
      return sendError(
        res,
        409,
        'CASE_CLOSED',
        'No se puede editar un caso cerrado.',
      )
    }

    const workflow = hasWorkflowRecords(id)

    if (workflow.has_claims || workflow.has_events) {
      return sendError(
        res,
        409,
        'REPORT_IN_WORKFLOW',
        'No se puede editar un reporte con reclamaciones o movimientos registrados.',
      )
    }

    const body = req.body ?? {}
    const updates = []
    const values = []

    for (const [field, column, maxLength] of [
      ['category', 'category', 60],
      ['description', 'description', 500],
      ['locationGeneral', 'location_general', 100],
    ]) {
      if (Object.hasOwn(body, field)) {
        const text = cleanText(body[field], maxLength)

        if (!text) {
          return sendError(
            res,
            400,
            'INVALID_FIELD',
            `El campo ${field} no es válido.`,
          )
        }

        updates.push(`${column} = ?`)
        values.push(text)
      }
    }

    if (Object.hasOwn(body, 'dateApprox')) {
      if (body.dateApprox === '' || body.dateApprox === null) {
        updates.push('date_approx = ?')
        values.push(null)
      } else if (isValidDate(body.dateApprox)) {
        updates.push('date_approx = ?')
        values.push(body.dateApprox)
      } else {
        return sendError(
          res,
          400,
          'INVALID_DATE',
          'La fecha debe tener formato AAAA-MM-DD.',
        )
      }
    }

    if (updates.length === 0) {
      return sendError(
        res,
        400,
        'NO_EDITABLE_FIELDS',
        'No enviaste campos editables.',
      )
    }

    values.push(id)

    db.prepare(`
      UPDATE reports
      SET ${updates.join(', ')}
      WHERE id = ? AND archived_at IS NULL
    `).run(...values)

    return res.json({
      data: reportForClient(getReport(id)),
    })
  } catch (error) {
    return next(error)
  }
})

// Archivar lógicamente un reporte; nunca borra filas ni historial
router.delete('/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id)

    if (!id) {
      return sendError(res, 400, 'INVALID_ID', 'El identificador no es válido.')
    }

    const report = getReport(id)

    if (!report) {
      return sendError(res, 404, 'REPORT_NOT_FOUND', 'No se encontró el reporte.')
    }

    if (!canManageReport(report, req.user)) {
      return sendError(res, 403, 'FORBIDDEN', 'No puedes archivar este reporte.')
    }

    const workflow = hasWorkflowRecords(id)

    if (workflow.has_claims || workflow.has_events) {
      return sendError(
        res,
        409,
        'REPORT_IN_WORKFLOW',
        'No se puede archivar un reporte con reclamaciones o movimientos registrados.',
      )
    }

    db.prepare(`
      UPDATE reports
      SET archived_at = CURRENT_TIMESTAMP
      WHERE id = ? AND archived_at IS NULL
    `).run(id)

    return res.status(204).end()
  } catch (error) {
    return next(error)
  }
})

export default router
