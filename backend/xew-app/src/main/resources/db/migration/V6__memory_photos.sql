-- Une photo souvenir dit de quel moment elle est. Sans moment, c'est une photo de l'invitation.
ALTER TABLE event_photos ADD COLUMN moment text CHECK (moment IN ('BEFORE', 'DURING', 'AFTER'));
