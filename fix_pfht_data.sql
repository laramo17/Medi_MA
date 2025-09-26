-- Script pour corriger les données pfht dans la table medicaments
-- Ce script convertit les valeurs avec virgules en valeurs avec points décimaux

-- 1. D'abord, créons une colonne temporaire pour stocker les valeurs converties
ALTER TABLE medicaments ADD COLUMN pfht_temp DOUBLE;

-- 2. Convertissons les valeurs avec virgules en valeurs avec points décimaux
UPDATE medicaments 
SET pfht_temp = CAST(REPLACE(pfht, ',', '.') AS DECIMAL(10,2))
WHERE pfht IS NOT NULL AND pfht != '';

-- 3. Supprimons l'ancienne colonne pfht
ALTER TABLE medicaments DROP COLUMN pfht;

-- 4. Renommons la colonne temporaire en pfht
ALTER TABLE medicaments CHANGE pfht_temp pfht DOUBLE;

-- 5. Mettons à jour les valeurs NULL ou vides avec 0.0
UPDATE medicaments SET pfht = 0.0 WHERE pfht IS NULL;

-- 6. Vérifions les données
SELECT id, specialite, pfht FROM medicaments LIMIT 10; 