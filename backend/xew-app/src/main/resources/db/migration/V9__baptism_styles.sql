-- Les trois premiers modèles de baptême sont remplacés. Une fête déjà habillée avec eux prend le modèle le plus proche.
UPDATE events SET details = jsonb_set(details, '{style}', to_jsonb(CASE details ->> 'style'
    WHEN 'BERCEAU_LUNE' THEN 'NUAGES_RELIEF' WHEN 'VOILE_FLEURI' THEN 'PORTRAIT_FLEURI' ELSE 'TROUSSEAU_BRODE' END))
WHERE details ->> 'style' IN ('CALEBASSE', 'BERCEAU_LUNE', 'VOILE_FLEURI');
