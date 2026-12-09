-- Favorites are owned by an anonymous profile, identified by its sync code.
CREATE TABLE IF NOT EXISTS profiles (
  code       text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- One row per saved city; position keeps the user's ordering.
CREATE TABLE IF NOT EXISTS favorites (
  code     text NOT NULL REFERENCES profiles (code) ON DELETE CASCADE,
  position int  NOT NULL,
  city     jsonb NOT NULL,
  PRIMARY KEY (code, position)
);
