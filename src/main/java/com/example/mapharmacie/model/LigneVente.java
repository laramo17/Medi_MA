package com.example.mapharmacie.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.io.Serializable;

@Entity
@Table(name = "LigneVente")
@IdClass(LigneVenteId.class)
public class LigneVente implements Serializable {

    @Id
    @ManyToOne
    @JoinColumn(name = "id_vente")
    @JsonIgnore
    private Vente vente;

    @Id
    @ManyToOne
    @JoinColumn(name = "id_medicament")
    private Medicament medicament;

    private int quantite;
    private double prix_unitaire;
    private double sous_total;

    public LigneVente() {}

    public LigneVente(Vente vente, Medicament medicament, int quantite, double prix_unitaire, double sous_total) {
        this.vente = vente;
        this.medicament = medicament;
        this.quantite = quantite;
        this.prix_unitaire = prix_unitaire;
        this.sous_total = sous_total;
    }

    public Vente getVente() {
        return vente;
    }

    public void setVente(Vente vente) {
        this.vente = vente;
    }

    public Medicament getMedicament() {
        return medicament;
    }

    public void setMedicament(Medicament medicament) {
        this.medicament = medicament;
    }

    public int getQuantite() {
        return quantite;
    }

    public void setQuantite(int quantite) {
        this.quantite = quantite;
    }

    public double getPrix_unitaire() {
        return prix_unitaire;
    }

    public void setPrix_unitaire(double prix_unitaire) {
        this.prix_unitaire = prix_unitaire;
    }

    public double getSous_total() {
        return sous_total;
    }

    public void setSous_total(double sous_total) {
        this.sous_total = sous_total;
    }

    // Helper method to get vente ID for JSON serialization
    @JsonProperty("id_vente")
    public int getIdVente() {
        return vente != null ? vente.getId_vente() : 0;
    }

    // Helper method to get medicament ID for JSON serialization
    @JsonProperty("id_medicament")
    public int getIdMedicament() {
        return medicament != null ? medicament.getId() : 0;
    }
}
