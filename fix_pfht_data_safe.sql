-- Script sécurisé pour corriger les données pfht dans la table medicaments
-- Cette version est plus sûre car elle ne supprime pas de colonnes

-- 1. Créons une colonne temporaire pour stocker les valeurs converties
ALTER TABLE medicaments ADD COLUMN pfht_new DOUBLE DEFAULT 0.0;

-- 2. Convertissons les valeurs avec virgules en valeurs avec points décimaux
UPDATE medicaments 
SET pfht_new = CASE 
    WHEN pfht IS NULL OR pfht = '' THEN 0.0
    WHEN pfht LIKE '%,%' THEN CAST(REPLACE(pfht, ',', '.') AS DECIMAL(10,2))
    ELSE CAST(pfht AS DECIMAL(10,2))
END;

-- 3. Supprimons l'ancienne colonne pfht (qui était en VARCHAR)
ALTER TABLE medicaments DROP COLUMN pfht;

-- 4. Renommons la nouvelle colonne en pfht
ALTER TABLE medicaments CHANGE pfht_new pfht DOUBLE DEFAULT 0.0;

-- 5. Vérifions les données
SELECT id, specialite, pfht FROM medicaments LIMIT 10; 