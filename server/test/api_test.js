import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const serverDirectory = fileURLToPath(new URL('../', import.meta.url))

let tempDirectory
let serverProcess
let baseUrl
let moderatorToken

async function getAvailablePort() {
  const listener = createServer()

  await new Promise((resolve, reject) => {
    listener.once('error', reject)
    listener.listen(0, '127.0.0.1', resolve)
  })

  const { port } = listener.address()

  await new Promise((resolve, reject) => {
    listener.close((error) => {
      if (error) reject(error)
      else resolve()
    })
  })

  return port
}

async function waitForServer() {
  const deadline = Date.now() + 10000

  while (Date.now() < deadline) {
    if (serverProcess.exitCode !== null) {
      throw new Error('El servidor terminó antes de iniciar.')
    }

    try {
      const response = await fetch(`${baseUrl}/api/health`)
      if (response.ok) return
    } catch {}

    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  throw new Error('El servidor no respondió dentro del tiempo esperado.')
}

async function request(path, options = {}) {
  const { method = 'GET', token, body } = options
  const headers = {}

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  return {
    status: response.status,
    payload: await response.json(),
  }
}

before(async () => {
  tempDirectory = await mkdtemp(join(tmpdir(), 'encuentra-uv-test-'))

  const port = await getAvailablePort()
  const databasePath = join(tempDirectory, 'test.sqlite')
  const moderatorEmail = 'moderator@example.test'
  const moderatorPassword = `Mod-${randomUUID()}-Aa1!`

  const testEnvironment = {
    ...process.env,
    PORT: String(port),
    DATABASE_PATH: databasePath,
    JWT_SECRET: randomBytes(48).toString('hex'),
    CLIENT_ORIGIN: 'http://localhost:5173',
    DEMO_MODERATOR_NAME: 'Moderador de prueba',
    DEMO_MODERATOR_EMAIL: moderatorEmail,
    DEMO_MODERATOR_PASSWORD: moderatorPassword,
    DEMO_STUDENT_NAME: 'Estudiante de prueba',
    DEMO_STUDENT_EMAIL: 'student@example.test',
    DEMO_STUDENT_PASSWORD: `Student-${randomUUID()}-Aa1!`,
  }

  execFileSync(process.execPath, ['data/seed.js'], {
    cwd: serverDirectory,
    env: testEnvironment,
    stdio: 'pipe',
  })

  serverProcess = spawn(process.execPath, ['src/app.js'], {
    cwd: serverDirectory,
    env: testEnvironment,
    stdio: 'ignore',
  })

  baseUrl = `http://127.0.0.1:${port}`
  await waitForServer()

  const login = await request('/api/auth/login', {
    method: 'POST',
    body: {
      email: moderatorEmail,
      password: moderatorPassword,
    },
  })

  assert.equal(login.status, 200)
  moderatorToken = login.payload.data.token
})

after(async () => {
  if (serverProcess && serverProcess.exitCode === null) {
    const processExited = new Promise((resolve) => {
      serverProcess.once('exit', resolve)
    })

    serverProcess.kill()
    await processExited
  }

  if (tempDirectory) {
    await rm(tempDirectory, { recursive: true, force: true })
  }
})

test('la API responde en la ruta de salud', async () => {
  const result = await request('/api/health')

  assert.equal(result.status, 200)
  assert.equal(result.payload.data.status, 'ok')
})

test('conserva el traslado y la entrega en el flujo de reclamación', async () => {
  const runId = randomUUID()
  const password = `Test-${runId}-Aa1!`

  const creator = await request('/api/auth/register', {
    method: 'POST',
    body: {
      displayName: 'Estudiante creador de prueba',
      email: `creator-${runId}@example.test`,
      password,
    },
  })

  assert.equal(creator.status, 201)

  const report = await request('/api/reports', {
    method: 'POST',
    token: creator.payload.data.token,
    body: {
      kind: 'found',
      category: 'Accesorios',
      description: `Objeto de prueba ${runId}`,
      dateApprox: new Date().toISOString().slice(0, 10),
      locationGeneral: 'Edificio de prueba',
    },
  })

  assert.equal(report.status, 201)
  const reportId = report.payload.data.id

  const transfer = await request(
    `/api/reports/${reportId}/custody-events`,
    {
      method: 'POST',
      token: moderatorToken,
      body: {
        type: 'transfer_to_secretariat',
        note: 'Traslado ficticio de prueba',
      },
    },
  )

  assert.equal(transfer.status, 201)
  assert.equal(transfer.payload.data.caseStatus, 'open')
  assert.equal(transfer.payload.data.custodyStatus, 'secretariat')

  const claimant = await request('/api/auth/register', {
    method: 'POST',
    body: {
      displayName: 'Estudiante reclamante de prueba',
      email: `claimant-${runId}@example.test`,
      password,
    },
  })

  assert.equal(claimant.status, 201)

  const claim = await request(`/api/reports/${reportId}/claims`, {
    method: 'POST',
    token: claimant.payload.data.token,
    body: {
      privateEvidence: 'Detalle ficticio para verificar la propiedad.',
    },
  })

  assert.equal(claim.status, 201)

  const decision = await request(
    `/api/claims/${claim.payload.data.id}/decision`,
    {
      method: 'PATCH',
      token: moderatorToken,
      body: {
        decision: 'approved',
        decisionNote: 'Evidencia de prueba verificada',
      },
    },
  )

  assert.equal(decision.status, 200)
  assert.equal(decision.payload.data.status, 'approved')

  const delivery = await request(
    `/api/reports/${reportId}/custody-events`,
    {
      method: 'POST',
      token: moderatorToken,
      body: {
        type: 'delivery_to_owner',
        claimId: claim.payload.data.id,
        note: 'Entrega ficticia al propietario',
      },
    },
  )

  assert.equal(delivery.status, 201)
  assert.equal(delivery.payload.data.caseStatus, 'closed')
  assert.equal(delivery.payload.data.custodyStatus, 'owner')

  const finalReport = await request(`/api/reports/${reportId}`, {
    token: moderatorToken,
  })

  assert.equal(finalReport.status, 200)
  assert.equal(finalReport.payload.data.canClaim, false)

  const history = await request(
    `/api/reports/${reportId}/history`,
    { token: moderatorToken },
  )

  assert.equal(history.status, 200)
  assert.deepEqual(
    history.payload.data.map((event) => [
      event.type,
      event.fromCustody,
      event.toCustody,
    ]),
    [
      ['transfer_to_secretariat', 'finder', 'secretariat'],
      ['delivery_to_owner', 'secretariat', 'owner'],
    ],
  )
})