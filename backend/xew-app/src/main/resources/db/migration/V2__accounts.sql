CREATE TABLE users (
    id            uuid PRIMARY KEY,
    phone         text NOT NULL UNIQUE CHECK (phone ~ '^\+[1-9][0-9]{6,14}$'),
    display_name  text,
    language      text NOT NULL CHECK (language IN ('WO', 'FR')),
    created_at    timestamptz NOT NULL,
    updated_at    timestamptz NOT NULL
);

-- Un code ne se lit pas dans la base : seule son empreinte y est.
CREATE TABLE login_codes (
    id          uuid PRIMARY KEY,
    phone       text NOT NULL,
    code_hash   text NOT NULL,
    attempts    int NOT NULL DEFAULT 0,
    created_at  timestamptz NOT NULL,
    expires_at  timestamptz NOT NULL,
    used_at     timestamptz
);
CREATE INDEX login_codes_phone ON login_codes (phone, created_at DESC);
CREATE INDEX login_codes_created ON login_codes (created_at);

CREATE TABLE sessions (
    id          uuid PRIMARY KEY,
    token_hash  text NOT NULL UNIQUE,
    user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at  timestamptz NOT NULL,
    expires_at  timestamptz NOT NULL
);
CREATE INDEX sessions_user ON sessions (user_id);

-- Une fête sans propriétaire a été créée par l'équipe Xew.
ALTER TABLE events ADD COLUMN owner_id uuid REFERENCES users (id);
CREATE INDEX events_owner ON events (owner_id, created_at DESC);

CREATE TABLE audit_log (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    at         timestamptz NOT NULL DEFAULT now(),
    actor      text NOT NULL,
    action     text NOT NULL,
    target     text,
    ip         text
);
CREATE INDEX audit_log_at ON audit_log (at DESC);
