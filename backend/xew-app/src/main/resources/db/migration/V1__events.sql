CREATE TABLE events (
    id          uuid PRIMARY KEY,
    slug        text NOT NULL UNIQUE,
    status      text NOT NULL CHECK (status IN ('DRAFT', 'PUBLISHED')),
    details     jsonb NOT NULL,
    version     bigint NOT NULL,
    created_at  timestamptz NOT NULL,
    updated_at  timestamptz NOT NULL
);

CREATE TABLE guest_replies (
    id          uuid PRIMARY KEY,
    event_id    uuid NOT NULL REFERENCES events (id) ON DELETE CASCADE,
    name        text NOT NULL,
    attending   boolean NOT NULL,
    party_size  int NOT NULL CHECK (party_size BETWEEN 0 AND 10),
    message     text NOT NULL,
    created_at  timestamptz NOT NULL
);
CREATE INDEX guest_replies_event ON guest_replies (event_id, created_at DESC);
