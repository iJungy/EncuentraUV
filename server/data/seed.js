import 'dotenv/config'
import bcrypt from 'bcryptjs'
import db from '../src/db.js'

const requiredVariables = [
  'DEMO_MODERATOR_NAME',
  'DEMO_MODERATOR_EMAIL',
  'DEMO_MODERATOR_PASSWORD',
  'DEMO_STUDENT_NAME',
  'DEMO_STUDENT_EMAIL',
  'DEMO_STUDENT_PASSWORD',
]

for (const variableName of requiredVariables) {
  if (!process.env[variableName]) {
    throw new Error(`Falta configurar ${variableName} en server/.env`)
  }
}

const insertUser = db.prepare(`
  INSERT INTO users (display_name, email, password_hash, role)
  VALUES (@displayName, @email, @passwordHash, @role)
  ON CONFLICT(email) DO UPDATE SET
    display_name = excluded.display_name,
    password_hash = excluded.password_hash,
    role = excluded.role
  RETURNING id
`)

const seedUsers = db.transaction(() => {
  const moderator = insertUser.get({
    displayName: process.env.DEMO_MODERATOR_NAME,
    email: process.env.DEMO_MODERATOR_EMAIL,
    passwordHash: bcrypt.hashSync(process.env.DEMO_MODERATOR_PASSWORD, 10),
    role: 'moderator',
  })

  const student = insertUser.get({
    displayName: process.env.DEMO_STUDENT_NAME,
    email: process.env.DEMO_STUDENT_EMAIL,
    passwordHash: bcrypt.hashSync(process.env.DEMO_STUDENT_PASSWORD, 10),
    role: 'student',
  })

  return { moderatorId: moderator.id, studentId: student.id }
})

const { moderatorId } = seedUsers()

const sampleDescription = 'Llavero negro de demostración'

const existingReport = db
  .prepare('SELECT id FROM reports WHERE description = ?')
  .get(sampleDescription)

if (!existingReport) {
  db.prepare(`
    INSERT INTO reports (
      created_by,
      kind,
      category,
      description,
      date_approx,
      location_general,
      case_status,
      custody_status
    )
    VALUES (?, 'found', 'Accesorios', ?, '2026-12-01', 'Edificio de prueba', 'open', 'finder')
  `).run(moderatorId, sampleDescription)
} else {
  const hasWorkflow = db.prepare(`
    SELECT
      EXISTS (SELECT 1 FROM claims WHERE report_id = ?) OR
      EXISTS (SELECT 1 FROM custody_events WHERE report_id = ?) AS present
  `).get(existingReport.id, existingReport.id)

  if (!hasWorkflow.present) {
    db.prepare(`
      UPDATE reports
      SET created_by = ?
      WHERE id = ?
    `).run(moderatorId, existingReport.id)
  }
}

console.log('Datos de demostración preparados.')
db.close()
