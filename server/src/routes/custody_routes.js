import { Router } from 'express'
import db from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

function sendError(res, status, code, message) {
  return res.status(status).json({
    error: { code, message },
  })
}

function parseId(value) {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

const eventSelect = `
  SELECT
    e.id,
    e.report_id,
    e.event_type,
    e.from_custody,
    e.to_custody,
    e.moderator_id,
    e.claim_id,
    e.note,
    e.created_at,
    u.display_name AS moderator_name
  FROM custody_events e
  JOIN users u ON u.id = e.moderator_id
`

function eventForClient(row) {
  return {
    id: row.id,
    reportId: row.report_id,
    type: row.event_type,
    fromCustody: row.from_custody,
    toCustody: row.to_custody,
    moderator: {
      id: row.moderator_id,
      displayName: row.moderator_name,
    },
    claimId: row.claim_id,
    note: row.note,
    createdAt: row.created_at,
  }
}

router.get('/custody-events', requireRole('moderator'), (_req, res) => {
  const events = db
    .prepare(`
      ${eventSelect}
      ORDER BY e.created_at DESC, e.id DESC
    `)
    .all()

  return res.json({ data: events.map(eventForClient) })
})

router.get('/reports/:reportId/history', (req, res) => {
  const reportId = parseId(req.params.reportId)

  if (!reportId) {
    return sendError(res, 400, 'INVALID_ID', 'El reporte no es válido.')
  }

  const report = db
    .prepare(`
      SELECT id
      FROM reports
      WHERE id = ? AND archived_at IS NULL
    `)
    .get(reportId)

  if (!report) {
    return sendError(res, 404, 'REPORT_NOT_FOUND', 'No se encontró el reporte.')
  }

  const events = db
    .prepare(`
      ${eventSelect}
      WHERE e.report_id = ?
      ORDER BY e.created_at ASC, e.id ASC
    `)
    .all(reportId)

  return res.json({
    data: events.map(eventForClient),
  })
})

router.post(
  '/reports/:reportId/custody-events',
  requireRole('moderator'),
  (req, res) => {
    const reportId = parseId(req.params.reportId)

    if (!reportId) {
      return sendError(res, 400, 'INVALID_ID', 'El reporte no es válido.')
    }

    const eventType = req.body?.type
    const note =
      typeof req.body?.note === 'string' ? req.body.note.trim() : ''

    if (
      !['transfer_to_secretariat', 'delivery_to_owner'].includes(eventType)
    ) {
      return sendError(res, 400, 'INVALID_EVENT_TYPE', 'El movimiento no es válido.')
    }

    if (note.length < 3 || note.length > 500) {
      return sendError(
        res,
        400,
        'INVALID_NOTE',
        'La nota debe tener entre 3 y 500 caracteres.',
      )
    }

    let claimId = null

    if (eventType === 'delivery_to_owner') {
      claimId = parseId(req.body?.claimId)

      if (!claimId) {
        return sendError(
          res,
          400,
          'INVALID_CLAIM_ID',
          'La entrega debe asociarse a una reclamación.',
        )
      }
    }

    const recordEvent = db.transaction(() => {
      const report = db
        .prepare(`
          SELECT id, kind, case_status, custody_status
          FROM reports
          WHERE id = ? AND archived_at IS NULL
        `)
        .get(reportId)

      if (!report) {
        return {
          error: [404, 'REPORT_NOT_FOUND', 'No se encontró el reporte.'],
        }
      }

      if (
        report.kind !== 'found' ||
        report.case_status !== 'open' ||
        report.custody_status === 'owner'
      ) {
        return {
          error: [
            409,
            'REPORT_NOT_AVAILABLE',
            'El reporte ya no está disponible para movimientos de custodia.',
          ],
        }
      }

      let nextCustody
      let nextCaseStatus = report.case_status

      if (eventType === 'transfer_to_secretariat') {
        if (report.custody_status !== 'finder') {
          return {
            error: [
              409,
              'ALREADY_TRANSFERRED',
              'El objeto no está bajo custodia de quien lo encontró.',
            ],
          }
        }

        const approvedClaim = db
          .prepare(`
            SELECT id
            FROM claims
            WHERE report_id = ? AND status = 'approved'
          `)
          .get(reportId)

        if (approvedClaim) {
          return {
            error: [
              409,
              'CLAIM_ALREADY_APPROVED',
              'El objeto tiene una reclamación aprobada.',
            ],
          }
        }

        nextCustody = 'secretariat'
      } else {
        const claim = db
          .prepare(`
            SELECT id
            FROM claims
            WHERE id = ?
              AND report_id = ?
              AND status = 'approved'
          `)
          .get(claimId, reportId)

        if (!claim) {
          return {
            error: [
              409,
              'APPROVED_CLAIM_REQUIRED',
              'La entrega requiere una reclamación aprobada para este reporte.',
            ],
          }
        }

        nextCustody = 'owner'
        nextCaseStatus = 'closed'
      }

      const update = db
        .prepare(`
          UPDATE reports
          SET custody_status = ?,
              case_status = ?
          WHERE id = ?
            AND case_status = 'open'
            AND custody_status = ?
        `)
        .run(
          nextCustody,
          nextCaseStatus,
          reportId,
          report.custody_status,
        )

      if (update.changes !== 1) {
        return {
          error: [
            409,
            'REPORT_STATE_CHANGED',
            'El estado del reporte cambió; vuelve a consultar el caso.',
          ],
        }
      }

      const event = db
        .prepare(`
          INSERT INTO custody_events (
            report_id,
            event_type,
            from_custody,
            to_custody,
            moderator_id,
            claim_id,
            note
          )
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          reportId,
          eventType,
          report.custody_status,
          nextCustody,
          req.user.id,
          claimId,
          note,
        )

      const savedEvent = db
        .prepare(`${eventSelect} WHERE e.id = ?`)
        .get(event.lastInsertRowid)

      return {
        event: savedEvent,
        caseStatus: nextCaseStatus,
        custodyStatus: nextCustody,
      }
    })

    const result = recordEvent.immediate()

    if (result.error) {
      return sendError(res, ...result.error)
    }

    return res.status(201).json({
      data: {
        event: eventForClient(result.event),
        caseStatus: result.caseStatus,
        custodyStatus: result.custodyStatus,
      },
    })
  },
)

export default router
