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

const claimSelect = `
  SELECT
    c.id,
    c.report_id,
    c.claimant_id,
    c.private_evidence,
    c.status,
    c.reviewer_id,
    c.decision_note,
    c.created_at,
    c.decided_at,
    u.display_name AS claimant_name,
    u.email AS claimant_email,
    r.kind AS report_kind,
    r.category AS report_category,
    r.description AS report_description,
    r.location_general AS report_location,
    r.case_status AS report_case_status,
    r.custody_status AS report_custody_status
  FROM claims c
  JOIN users u ON u.id = c.claimant_id
  JOIN reports r ON r.id = c.report_id
`

function claimForClient(row) {
  return {
    id: row.id,
    status: row.status,
    privateEvidence: row.private_evidence,
    decisionNote: row.decision_note,
    createdAt: row.created_at,
    decidedAt: row.decided_at,
    claimant: {
      id: row.claimant_id,
      displayName: row.claimant_name,
      email: row.claimant_email,
    },
    report: {
      id: row.report_id,
      kind: row.report_kind,
      category: row.report_category,
      description: row.report_description,
      locationGeneral: row.report_location,
      caseStatus: row.report_case_status,
      custodyStatus: row.report_custody_status,
    },
  }
}

// el estudiante presenta una reclamacion privada
router.post(
  '/reports/:reportId/claims',
  requireRole('student'),
  (req, res, next) => {
    try {
      const reportId = parseId(req.params.reportId)

      if (!reportId) {
        return sendError(res, 400, 'INVALID_ID', 'El reporte no es válido.')
      }

      const privateEvidence =
        typeof req.body?.privateEvidence === 'string'
          ? req.body.privateEvidence.trim()
          : ''

      if (privateEvidence.length < 5 || privateEvidence.length > 1000) {
        return sendError(
          res,
          400,
          'INVALID_EVIDENCE',
          'La información para verificar la propiedad debe tener entre 5 y 1000 caracteres.',
        )
      }

      const report = db
        .prepare(`
          SELECT id, created_by, kind, case_status, custody_status
          FROM reports
          WHERE id = ? AND archived_at IS NULL
        `)
        .get(reportId)

      if (!report) {
        return sendError(res, 404, 'REPORT_NOT_FOUND', 'No se encontró el reporte.')
      }

      if (
        report.kind !== 'found' ||
        report.case_status !== 'open' ||
        report.custody_status === 'owner'
      ) {
        return sendError(
          res,
          409,
          'REPORT_NOT_CLAIMABLE',
          'Este reporte no está disponible para reclamación.',
        )
      }

      if (report.created_by === req.user.id) {
        return sendError(
          res,
          403,
          'CANNOT_CLAIM_OWN_REPORT',
          'No puedes reclamar un reporte que tú publicaste.',
        )
      }

      const approvedClaim = db
        .prepare(`
          SELECT id
          FROM claims
          WHERE report_id = ? AND status = 'approved'
        `)
        .get(reportId)

      if (approvedClaim) {
        return sendError(
          res,
          409,
          'CLAIM_ALREADY_APPROVED',
          'Este reporte ya tiene una reclamación aprobada.',
        )
      }

      const pendingClaim = db
        .prepare(`
          SELECT id
          FROM claims
          WHERE report_id = ?
            AND claimant_id = ?
            AND status = 'pending'
        `)
        .get(reportId, req.user.id)

      if (pendingClaim) {
        return sendError(
          res,
          409,
          'CLAIM_ALREADY_PENDING',
          'Ya tienes una reclamación pendiente para este reporte.',
        )
      }

      const result = db
        .prepare(`
          INSERT INTO claims (report_id, claimant_id, private_evidence)
          VALUES (?, ?, ?)
        `)
        .run(reportId, req.user.id, privateEvidence)

      const claim = db
        .prepare(`${claimSelect} WHERE c.id = ?`)
        .get(result.lastInsertRowid)

      return res.status(201).json({
        data: claimForClient(claim),
      })
    } catch (error) {
      return next(error)
    }
  },
)

// el estudiante consulta sus propias reclamaciones y evidencia privada
router.get('/claims/mine', requireRole('student'), (req, res) => {
  const rows = db
    .prepare(`
      ${claimSelect}
      WHERE c.claimant_id = ?
      ORDER BY c.created_at DESC, c.id DESC
    `)
    .all(req.user.id)

  return res.json({
    data: rows.map(claimForClient),
  })
})

// solo moderadores pueden consultar la cola y ver la evidencia privada
router.get(
  '/moderation/claims',
  requireRole('moderator'),
  (req, res) => {
    const status = req.query.status ?? 'pending'

    if (
      typeof status !== 'string' ||
      !['pending', 'approved', 'rejected'].includes(status)
    ) {
      return sendError(
        res,
        400,
        'INVALID_STATUS',
        'El estado solicitado no es válido.',
      )
    }

    const rows = db
      .prepare(`
        ${claimSelect}
        WHERE c.status = ?
        ORDER BY c.created_at ASC, c.id ASC
      `)
      .all(status)

    return res.json({
      data: rows.map(claimForClient),
    })
  },
)

// solo moderadores pueden aprobar o rechazar una reclamacion pendiente
router.patch(
  '/claims/:claimId/decision',
  requireRole('moderator'),
  (req, res) => {
    const claimId = parseId(req.params.claimId)

    if (!claimId) {
      return sendError(res, 400, 'INVALID_ID', 'La reclamación no es válida.')
    }

    const decision = req.body?.decision
    const rawNote = req.body?.decisionNote

    if (!['approved', 'rejected'].includes(decision)) {
      return sendError(
        res,
        400,
        'INVALID_DECISION',
        'La decisión debe ser approved o rejected.',
      )
    }

    if (
      rawNote !== undefined &&
      rawNote !== null &&
      (typeof rawNote !== 'string' || rawNote.trim().length > 500)
    ) {
      return sendError(
        res,
        400,
        'INVALID_DECISION_NOTE',
        'La nota no debe exceder 500 caracteres.',
      )
    }

    const decisionNote =
      typeof rawNote === 'string' && rawNote.trim()
        ? rawNote.trim()
        : null

    const decideClaim = db.transaction(() => {
      const claim = db
        .prepare(`
          SELECT c.id, c.report_id, c.status
          FROM claims c
          WHERE c.id = ?
        `)
        .get(claimId)

      if (!claim) {
        return {
          error: [404, 'CLAIM_NOT_FOUND', 'No se encontró la reclamación.'],
        }
      }

      if (claim.status !== 'pending') {
        return {
          error: [
            409,
            'CLAIM_ALREADY_RESOLVED',
            'La reclamación ya fue resuelta.',
          ],
        }
      }

      const report = db
        .prepare(`
          SELECT kind, case_status, custody_status
          FROM reports
          WHERE id = ? AND archived_at IS NULL
        `)
        .get(claim.report_id)

      if (
        !report ||
        report.kind !== 'found' ||
        report.case_status !== 'open' ||
        report.custody_status === 'owner'
      ) {
        return {
          error: [
            409,
            'REPORT_NOT_CLAIMABLE',
            'El reporte ya no está disponible para reclamación.',
          ],
        }
      }

      if (decision === 'approved') {
        const anotherApprovedClaim = db
          .prepare(`
            SELECT id
            FROM claims
            WHERE report_id = ?
              AND status = 'approved'
              AND id <> ?
          `)
          .get(claim.report_id, claimId)

        if (anotherApprovedClaim) {
          return {
            error: [
              409,
              'ANOTHER_CLAIM_APPROVED',
              'El reporte ya tiene otra reclamación aprobada.',
            ],
          }
        }
      }

      db.prepare(`
        UPDATE claims
        SET status = ?,
            reviewer_id = ?,
            decision_note = ?,
            decided_at = CURRENT_TIMESTAMP
        WHERE id = ? AND status = 'pending'
      `).run(decision, req.user.id, decisionNote, claimId)

      if (decision === 'approved') {
        db.prepare(`
          UPDATE claims
          SET status = 'rejected',
              reviewer_id = ?,
              decision_note = 'Otra reclamación fue aprobada.',
              decided_at = CURRENT_TIMESTAMP
          WHERE report_id = ?
            AND id <> ?
            AND status = 'pending'
        `).run(req.user.id, claim.report_id, claimId)
      }

      const updatedClaim = db
        .prepare(`${claimSelect} WHERE c.id = ?`)
        .get(claimId)

      return { claim: updatedClaim }
    })

    const result = decideClaim.immediate()

    if (result.error) {
      return sendError(res, ...result.error)
    }

    return res.json({
      data: claimForClient(result.claim),
    })
  },
)

export default router
