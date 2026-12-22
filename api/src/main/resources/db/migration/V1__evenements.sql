CREATE TABLE evenement (
    id          uuid PRIMARY KEY,
    slug        text NOT NULL UNIQUE,
    etat        text NOT NULL CHECK (etat IN ('BROUILLON', 'PUBLIE')),
    fiche       jsonb NOT NULL,
    cree_le     timestamptz NOT NULL DEFAULT now(),
    modifie_le  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reponse (
    id            uuid PRIMARY KEY,
    evenement_id  uuid NOT NULL REFERENCES evenement (id) ON DELETE CASCADE,
    nom           text NOT NULL,
    present       boolean NOT NULL,
    personnes     int NOT NULL CHECK (personnes BETWEEN 0 AND 10),
    message       text NOT NULL DEFAULT '',
    recue_le      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reponse_evenement ON reponse (evenement_id, recue_le DESC);
