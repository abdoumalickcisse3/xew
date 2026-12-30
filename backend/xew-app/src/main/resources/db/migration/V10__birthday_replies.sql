-- À l'anniversaire d'un enfant, les invités disent combien d'enfants viennent et leurs allergies.
ALTER TABLE guest_replies
    ADD COLUMN children int NOT NULL DEFAULT 0 CHECK (children BETWEEN 0 AND 10),
    ADD COLUMN allergies text NOT NULL DEFAULT '';
