-- Le jour de la fête, les invités ajoutent des photos. Elles attendent l'accord du client avant de paraître.
ALTER TABLE event_photos ADD COLUMN guest_name text;
ALTER TABLE event_photos ADD COLUMN approved boolean NOT NULL DEFAULT true;

-- Un mot d'invité, écrit, enregistré à la voix, ou les deux. Le son est un fichier, comme les photos.
CREATE TABLE guest_words (
    id          uuid PRIMARY KEY,
    event_id    uuid NOT NULL REFERENCES events (id) ON DELETE CASCADE,
    guest_name  text NOT NULL,
    message     text NOT NULL,
    voice_type  text,
    approved    boolean NOT NULL DEFAULT false,
    created_at  timestamptz NOT NULL,
    CHECK (message <> '' OR voice_type IS NOT NULL)
);
CREATE INDEX guest_words_event ON guest_words (event_id, created_at);
