package com.example.mapharmacie.model;

import jakarta.persistence.*;
import java.util.Date;

@Entity
@Table(name = "Transaction")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id_transaction;

    // Purchase-related fields only
    @ManyToOne
    @JoinColumn(name = "commande_id")
    private Commande commande;

    @ManyToOne
    @JoinColumn(name = "fournisseur_id")
    private Fournisseur fournisseur;

    // Common fields
    @ManyToOne
    @JoinColumn(name = "produit_id")
    private Medicament produit;

    private int quantite_recue; // Quantity received (always positive for purchases)

    @Temporal(TemporalType.TIMESTAMP)
    private Date date_reception; // Reception date

    @ManyToOne
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private Utilisateur user;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Column(name = "justificatif_fichier")
    private String justificatif_fichier;

    public Transaction() {}

    public Transaction(int id_transaction, Commande commande, Medicament produit, int quantite_recue, 
                      Date date_reception, Fournisseur fournisseur, Tenant tenant, Utilisateur user, 
                      String note, String justificatif_fichier) {
        this.id_transaction = id_transaction;
        this.commande = commande;
        this.produit = produit;
        this.quantite_recue = quantite_recue;
        this.date_reception = date_reception;
        this.fournisseur = fournisseur;
        this.tenant = tenant;
        this.user = user;
        this.note = note;
        this.justificatif_fichier = justificatif_fichier;
    }

    // Getters and Setters
    public int getId_transaction() {
        return id_transaction;
    }

    public void setId_transaction(int id_transaction) {
        this.id_transaction = id_transaction;
    }

    public Commande getCommande() {
        return commande;
    }

    public void setCommande(Commande commande) {
        this.commande = commande;
    }

    public Fournisseur getFournisseur() {
        return fournisseur;
    }

    public void setFournisseur(Fournisseur fournisseur) {
        this.fournisseur = fournisseur;
    }

    public Medicament getProduit() {
        return produit;
    }

    public void setProduit(Medicament produit) {
        this.produit = produit;
    }

    public int getQuantite_recue() {
        return quantite_recue;
    }

    public void setQuantite_recue(int quantite_recue) {
        this.quantite_recue = quantite_recue;
    }

    public Date getDate_reception() {
        return date_reception;
    }

    public void setDate_reception(Date date_reception) {
        this.date_reception = date_reception;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public Utilisateur getUser() {
        return user;
    }

    public void setUser(Utilisateur user) {
        this.user = user;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public String getJustificatif_fichier() {
        return justificatif_fichier;
    }

    public void setJustificatif_fichier(String justificatif_fichier) {
        this.justificatif_fichier = justificatif_fichier;
    }
} 