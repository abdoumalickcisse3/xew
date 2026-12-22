-- Le prix accepté par le client, et ce qu'il a vraiment payé.
ALTER TABLE events ADD COLUMN accepted_xof int CHECK (accepted_xof > 0);
ALTER TABLE events ADD COLUMN paid_xof int CHECK (paid_xof > 0);

-- Un accord donné avant cette version compte toujours, s'il porte encore sur le dernier prix annoncé.
UPDATE events e SET accepted_xof = c.quoted_price_xof
FROM (SELECT DISTINCT ON (event_id) event_id, quoted_price_xof FROM conversations
      WHERE accepted_at IS NOT NULL AND quoted_price_xof > 0 ORDER BY event_id, accepted_at DESC) c
WHERE c.event_id = e.id;

-- Un seul paiement par fête. Le lien se devine aussi peu qu'un mot de passe : un proche peut payer avec.
CREATE TABLE payments (
    id          uuid PRIMARY KEY,
    event_id    uuid NOT NULL UNIQUE REFERENCES events (id),
    token       text NOT NULL UNIQUE,
    paid_xof    int,
    paid_at     timestamptz,
    created_at  timestamptz NOT NULL
);

-- Chaque passage chez un opérateur. REVIEW : de l'argent reçu que l'équipe Xew doit regarder.
CREATE TABLE payment_attempts (
    id              uuid PRIMARY KEY,
    payment_id      uuid NOT NULL REFERENCES payments (id),
    method          text NOT NULL CHECK (method IN ('WAVE', 'ORANGE_MONEY')),
    status          text NOT NULL CHECK (status IN ('OPEN', 'SUCCEEDED', 'FAILED', 'EXPIRED', 'REVIEW')),
    amount_xof      int NOT NULL CHECK (amount_xof > 0),
    provider_id     text UNIQUE,
    launch_url      text,
    transaction_id  text,
    expires_at      timestamptz,
    created_at      timestamptz NOT NULL,
    updated_at      timestamptz NOT NULL
);
-- Deux paiements ouverts en même temps, ce serait risquer de faire payer deux fois.
CREATE UNIQUE INDEX payment_attempts_one_open ON payment_attempts (payment_id) WHERE status = 'OPEN';
CREATE INDEX payment_attempts_payment ON payment_attempts (payment_id, created_at DESC);
CREATE INDEX payment_attempts_open ON payment_attempts (created_at) WHERE status = 'OPEN';
