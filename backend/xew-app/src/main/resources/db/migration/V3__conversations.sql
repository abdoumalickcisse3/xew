-- Une conversation avec l'agent vocal. Les paroles ne sont pas gardées, seulement ce que la fête en retient.
CREATE TABLE conversations (
    id                 uuid PRIMARY KEY,
    owner_id           uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    event_id           uuid REFERENCES events (id) ON DELETE SET NULL,
    postponed          jsonb NOT NULL,
    memories_answered  boolean NOT NULL,
    quoted_price_xof   int,
    accepted_at        timestamptz,
    ended_at           timestamptz,
    connections        int NOT NULL,
    version            bigint NOT NULL,
    created_at         timestamptz NOT NULL,
    updated_at         timestamptz NOT NULL
);
CREATE INDEX conversations_owner ON conversations (owner_id, created_at DESC);
