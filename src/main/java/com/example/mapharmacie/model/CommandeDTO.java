package com.example.mapharmacie.model;

import java.util.List;

public class CommandeDTO {
    public Integer fournisseurId;
    public String date_commande;
    public String statut;
    public List<LigneCommandeDTO> lignes;

    public static class LigneCommandeDTO {
        public Integer medicamentId;
        public Integer quantite_commandee;
        public Integer quantite_recue;
        public Double prix_achat;
        
        @Override
        public String toString() {
            return "LigneCommandeDTO{medicamentId=" + medicamentId + 
                   ", quantite_commandee=" + quantite_commandee + 
                   ", quantite_recue=" + quantite_recue + 
                   ", prix_achat=" + prix_achat + "}";
        }
    }
    
    @Override
    public String toString() {
        return "CommandeDTO{fournisseurId=" + fournisseurId + 
               ", date_commande='" + date_commande + "'" +
               ", statut='" + statut + "'" +
               ", lignes=" + lignes + "}";
    }
} 