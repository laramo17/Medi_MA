package com.example.mapharmacie.model;

import java.util.List;

public class VenteDTO {
    public Integer clientId;
    public Integer utilisateurId;
    public List<LigneVenteDTO> lignes;

    // Getters and Setters
    public Integer getClientId() {
        return clientId;
    }

    public void setClientId(Integer clientId) {
        this.clientId = clientId;
    }

    public Integer getUtilisateurId() {
        return utilisateurId;
    }

    public void setUtilisateurId(Integer utilisateurId) {
        this.utilisateurId = utilisateurId;
    }

    public List<LigneVenteDTO> getLignes() {
        return lignes;
    }

    public void setLignes(List<LigneVenteDTO> lignes) {
        this.lignes = lignes;
    }

    public static class LigneVenteDTO {
        public Integer medicamentId;
        public Integer quantite;
        public Double prixUnitaire;

        // Getters and Setters for LigneVenteDTO
        public Integer getMedicamentId() {
            return medicamentId;
        }

        public void setMedicamentId(Integer medicamentId) {
            this.medicamentId = medicamentId;
        }

        public Integer getQuantite() {
            return quantite;
        }

        public void setQuantite(Integer quantite) {
            this.quantite = quantite;
        }

        public Double getPrixUnitaire() {
            return prixUnitaire;
        }

        public void setPrixUnitaire(Double prixUnitaire) {
            this.prixUnitaire = prixUnitaire;
        }
    }
} 