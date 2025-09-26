# Medi_MA
SaaS pour gestion des pharmacies marocaines

Gestion des médicaments, stocks, ventes, commandes fournisseurs et clients, avec des rôles (admin, pharmacien, assistant).
Backend Spring Boot (Java), frontend React, base MySQL.

## Lancer le projet

Créer une base MySQL `pharmacie`, puis définir `DB_PASSWORD` (et au besoin `DB_USER`, `JWT_SECRET`).

```bash
./mvnw spring-boot:run

cd frontend
npm install
npm start
```
