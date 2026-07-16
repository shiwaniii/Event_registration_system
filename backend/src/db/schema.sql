DROP TABLE IF EXISTS cancellation_logs CASCADE;
DROP TABLE IF EXISTS registrations CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(120) NOT NULL,
  email        VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role         VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE events (
  id               SERIAL PRIMARY KEY,
  title            VARCHAR(200) NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  location         VARCHAR(200) NOT NULL,
  starts_at        TIMESTAMPTZ NOT NULL,
  capacity         INTEGER NOT NULL CHECK (capacity > 0),
  registered_count INTEGER NOT NULL DEFAULT 0,
  category         VARCHAR(80) NOT NULL DEFAULT 'General',
  image_url        TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (registered_count >= 0 AND registered_count <= capacity)
);

CREATE TABLE registrations (
  id             SERIAL PRIMARY KEY,
  event_id       INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status         VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled')),
  registered_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  cancelled_at   TIMESTAMPTZ
);

-- Only one ACTIVE registration per (event,user); cancelled rows allowed to stack
CREATE UNIQUE INDEX registrations_active_unique
  ON registrations(event_id, user_id)
  WHERE status = 'active';

CREATE INDEX registrations_user_idx ON registrations(user_id);
CREATE INDEX registrations_event_idx ON registrations(event_id);

CREATE TABLE cancellation_logs (
  id              SERIAL PRIMARY KEY,
  registration_id INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  event_id        INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cancelled_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reason          TEXT
);
