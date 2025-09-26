package com.example.mapharmacie.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.io.Serializable;

@Entity
@Table(name = "LigneCommande")
@IdClass(LigneCommandeId.class)
public class LigneCommande implements Serializable {

    @Id
    @ManyToOne
    @JoinColumn(name = "id_commande")
    @JsonIgnore
    private Commande commande;

    @Id
    @ManyToOne
    @JoinColumn(name = "id_medicament")
    private Medicament medicament;

    private int quantite_commandee;
    private int quantite_recue;
    private double prix_achat;

    public LigneCommande() {}

    public LigneCommande(Commande commande, Medicament medicament, int quantite_commandee, int quantite_recue, double prix_achat) {
        this.commande = commande;
        this.medicament = medicament;
        this.quantite_commandee = quantite_commandee;
        this.quantite_recue = quantite_recue;
        this.prix_achat = prix_achat;
    }

    public Commande getCommande() {
        return commande;
    }

    public void setCommande(Commande commande) {
        this.commande = commande;
    }

    public Medicament getMedicament() {
        return medicament;
    }

    public void setMedicament(Medicament medicament) {
        this.medicament = medicament;
    }

    public int getQuantite_commandee() {
        return quantite_commandee;
    }

    public void setQuantite_commandee(int quantite_commandee) {
        this.quantite_commandee = quantite_commandee;
    }

    public int getQuantite_recue() {
        return quantite_recue;
    }

    public void setQuantite_recue(int quantite_recue) {
        this.quantite_recue = quantite_recue;
    }

    public double getPrix_achat() {
        return prix_achat;
    }

    public void setPrix_achat(double prix_achat) {
        this.prix_achat = prix_achat;
    }
}

