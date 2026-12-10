import Database from 'better-sqlite3'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const currentDirectory = dirname(fileURLToPath(import.meta.url))
const dataDirectory = join(currentDirectory, '..', 'data')
const databasePath = process.env.DATABASE_PATH ?? join(dataDirectory, 'encuentra.sqlite')
const schemaPath = join(dataDirectory, 'schema.sql')

mkdirSync(dataDirectory, { recursive: true })

const db = new Database(databasePath)

db.pragma('foreign_keys = ON')
db.exec(readFileSync(schemaPath, 'utf8'))

export default db