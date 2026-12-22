-- Les photos d'une fête. Les fichiers sont sur le disque du serveur, sous le nom de leur id.
CREATE TABLE event_photos (
    id          uuid PRIMARY KEY,
    event_id    uuid NOT NULL REFERENCES events (id) ON DELETE CASCADE,
    width       int NOT NULL,
    height      int NOT NULL,
    created_at  timestamptz NOT NULL
);
CREATE INDEX event_photos_event ON event_photos (event_id, created_at, id);

-- La fiche gardait des adresses de photos, jamais utilisées : Xew garde maintenant les photos lui-même.
UPDATE events SET details = details - 'photos' WHERE details ? 'photos';
