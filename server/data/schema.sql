PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  display_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student'
    CHECK (role IN ('student', 'moderator')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_by INTEGER NOT NULL
    REFERENCES users(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL
    CHECK (kind IN ('lost', 'found')),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  date_approx TEXT,
  location_general TEXT NOT NULL,
  case_status TEXT NOT NULL DEFAULT 'open'
    CHECK (case_status IN ('open', 'closed')),
  custody_status TEXT
    CHECK (custody_status IN ('finder', 'secretariat', 'owner')),
  archived_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS claims (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL
    REFERENCES reports(id) ON DELETE RESTRICT,
  claimant_id INTEGER NOT NULL
    REFERENCES users(id) ON DELETE RESTRICT,
  private_evidence TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewer_id INTEGER
    REFERENCES users(id) ON DELETE RESTRICT,
  decision_note TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  decided_at TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS one_approved_claim_per_report
  ON claims(report_id)
  WHERE status = 'approved';

CREATE TABLE IF NOT EXISTS custody_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL
    REFERENCES reports(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL
    CHECK (event_type IN ('transfer_to_secretariat', 'delivery_to_owner')),
  from_custody TEXT NOT NULL
    CHECK (from_custody IN ('finder', 'secretariat')),
  to_custody TEXT NOT NULL
    CHECK (to_custody IN ('secretariat', 'owner')),
  moderator_id INTEGER NOT NULL
    REFERENCES users(id) ON DELETE RESTRICT,
  claim_id INTEGER
    REFERENCES claims(id) ON DELETE RESTRICT,
  note TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CHECK (
    (
      event_type = 'transfer_to_secretariat'
      AND from_custody = 'finder'
      AND to_custody = 'secretariat'
      AND claim_id IS NULL
    )
    OR
    (
      event_type = 'delivery_to_owner'
      AND to_custody = 'owner'
      AND claim_id IS NOT NULL
    )
  )
);

CREATE INDEX IF NOT EXISTS reports_search_idx
  ON reports(kind, category, case_status, custody_status);

CREATE INDEX IF NOT EXISTS claims_review_idx
  ON claims(status, report_id);

CREATE INDEX IF NOT EXISTS custody_history_idx
  ON custody_events(report_id, created_at);

CREATE TRIGGER IF NOT EXISTS custody_events_no_update
BEFORE UPDATE ON custody_events
BEGIN
  SELECT RAISE(ABORT, 'custody events are immutable');
END;

CREATE TRIGGER IF NOT EXISTS custody_events_no_delete
BEFORE DELETE ON custody_events
BEGIN
  SELECT RAISE(ABORT, 'custody events are immutable');
END;

<<<<<<< HEAD
-- Fotografias asociadas a los reportes
CREATE TABLE IF NOT EXISTS report_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_id INTEGER NOT NULL,
    image_path TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (report_id)
        REFERENCES reports(id)
        ON DELETE CASCADE
);

-- Indice para consultar las fotografias de un reporte
CREATE INDEX IF NOT EXISTS report_images_report_idx
    ON report_images(report_id);
=======
CREATE TABLE IF NOT EXISTS report_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL,
  image_path TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (report_id)
    REFERENCES reports(id)
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS report_images_report_idx
  ON report_images(report_id);
>>>>>>> origin/JulianRamos
