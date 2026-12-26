-- Une référence courte, à dire au téléphone et à retrouver dans la liste des commandes.
CREATE SEQUENCE payment_reference START 1001;
ALTER TABLE payments ADD COLUMN reference text NOT NULL DEFAULT 'XEW-' || nextval('payment_reference');
ALTER TABLE payments ADD CONSTRAINT payments_reference_key UNIQUE (reference);

-- L'argent envoyé de téléphone à téléphone : le client le dit, l'équipe Xew regarde, puis confirme.
ALTER TABLE payments ADD COLUMN sent_xof int CHECK (sent_xof > 0);
ALTER TABLE payments ADD COLUMN sent_at timestamptz;
ALTER TABLE payments ADD COLUMN not_found_at timestamptz;
CREATE INDEX payments_sent ON payments (sent_at DESC) WHERE sent_at IS NOT NULL;

-- Une fête racontée à la voix. L'équipe écoute, puis remplit la fiche. Le son est un fichier, comme les photos.
CREATE TABLE voice_notes (
    id          uuid PRIMARY KEY,
    phone       text NOT NULL,
    voice_type  text NOT NULL,
    event_id    uuid REFERENCES events (id) ON DELETE SET NULL,
    handled_at  timestamptz,
    created_at  timestamptz NOT NULL
);
CREATE INDEX voice_notes_created ON voice_notes (created_at DESC);
CREATE INDEX voice_notes_phone ON voice_notes (phone, created_at);
