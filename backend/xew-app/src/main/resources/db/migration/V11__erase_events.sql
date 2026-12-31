-- Une fête effacée laisse son paiement, sans nom ni numéro : la date, le montant et la référence servent aux comptes.
ALTER TABLE payments ALTER COLUMN event_id DROP NOT NULL;
ALTER TABLE payments DROP CONSTRAINT payments_event_id_fkey;
ALTER TABLE payments ADD CONSTRAINT payments_event_id_fkey FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE SET NULL;
