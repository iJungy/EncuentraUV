const SESSION_KEY = 'encuentraUV.session'
const SESSION_EXPIRED_EVENT = 'encuentraUV.sessionExpired'

export class ApiError extends Error {
    constructor(message, status, code) {
        super(message)
        this.name = 'ApiError'
        this.status = status
        this.code = code
    }
}

export function readSession() {
    try {
        const value = window.localStorage.getItem(SESSION_KEY)
        return value ? JSON.parse(value) : null
    } catch {
        window.localStorage.removeItem(SESSION_KEY)
        return null
    }
}

export function saveSession(session) {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession({ notify = false } = {}) {
    window.localStorage.removeItem(SESSION_KEY)

    if (notify) {
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }
}

export function onSessionExpired(handler) {
    window.addEventListener(SESSION_EXPIRED_EVENT, handler)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handler)
}

export async function apiRequest(path, options = {}) {
    const { token: providedToken, body, headers: providedHeaders, ...fetchOptions } = options
    const token = providedToken ?? readSession()?.token
    const headers = new Headers(providedHeaders)

    if (body !== undefined) {
        headers.set('Content-Type', 'application/json')
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`)
    }

    let response

    try {
        response = await fetch(path.startsWith('/api/') ? path : `/api${path}`, {
            ...fetchOptions,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        })
    } catch {
        throw new Error('No se pudo conectar con el servidor. Comprueba que la API esté iniciada.')
    }

    if (response.status === 204) return null

    const payload = await response.json().catch(() => ({}))

    if (!response.ok) {
        if (response.status === 401 && token) {
            clearSession({ notify: true })
        }

        throw new ApiError(
            payload.error?.message || 'La solicitud no pudo completarse.',
            response.status,
            payload.error?.code,
        )
    }

    return payload
}

export function mapUser(user) {
    if (!user) return null

    return {
        id: user.id,
        display_name: user.displayName ?? user.display_name,
        email: user.email,
        role: user.role,
    }
}

export function mapReport(report) {
    return {
        id: report.id,
        created_by: report.createdBy ?? report.created_by,
        kind: report.kind,
        category: report.category,
        description: report.description,
        date_approx: report.dateApprox ?? report.date_approx ?? null,
        location_general: report.locationGeneral ?? report.location_general,
        case_status: report.caseStatus ?? report.case_status,
        custody_status: report.custodyStatus ?? report.custody_status ?? null,
        archived_at: report.archivedAt ?? report.archived_at ?? null,
        created_at: report.createdAt ?? report.created_at,
        images: (report.images ?? []).map(image => ({
            id: image.id,
            report_id: report.id,
            image_path: image.imagePath ?? image.image_path,
        })),
    }
}

export function mapClaim(claim) {
    return {
        id: claim.id,
        report_id: claim.report.id,
        claimant_id: claim.claimant.id,
        private_evidence: claim.privateEvidence,
        status: claim.status,
        reviewer_id: claim.reviewer?.id ?? null,
        decision_note: claim.decisionNote,
        created_at: claim.createdAt,
        decided_at: claim.decidedAt,
        claimant: {
            id: claim.claimant.id,
            display_name: claim.claimant.displayName,
            email: claim.claimant.email,
        },
    }
}

export function mapCustodyEvent(event) {
    return {
        id: event.id,
        report_id: event.reportId,
        event_type: event.type,
        from_status: event.fromCustody,
        to_status: event.toCustody,
        moderator_id: event.moderator.id,
        moderator_name: event.moderator.displayName,
        claim_id: event.claimId,
        note: event.note,
        created_at: event.createdAt,
    }
}
