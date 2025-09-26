package com.example.mapharmacie.model;

import com.example.mapharmacie.model.Enum.StatutCommande;
import com.example.mapharmacie.model.Tenant;
import jakarta.persistence.*;
import java.util.Date;
import java.util.List;

@Entity
@Table(name = "Commande")
public class Commande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id_commande;

    @ManyToOne
    @JoinColumn(name = "id_fournisseur")
    private Fournisseur fournisseur;

    @ManyToOne
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Temporal(TemporalType.DATE)
    private Date date_commande;

    @Temporal(TemporalType.DATE)
    private Date date_reception;

    @Enumerated(EnumType.STRING)
    private StatutCommande statut;

    private double montant_total;

    @Transient
    private List<LigneCommande> lignes;

    public Commande() {}

    public Commande(int id_commande, Fournisseur fournisseur, Date date_commande, Date date_reception, StatutCommande statut, double montant_total) {
        this.id_commande = id_commande;
        this.fournisseur = fournisseur;
        this.date_commande = date_commande;
        this.date_reception = date_reception;
        this.statut = statut;
        this.montant_total = montant_total;
    }

    public Fournisseur getFournisseur() {
        return fournisseur;
    }

    public void setFournisseur(Fournisseur fournisseur) {
        this.fournisseur = fournisseur;
    }

    public Date getDate_commande() {
        return date_commande;
    }

    public void setDate_commande(Date date_commande) {
        this.date_commande = date_commande;
    }

    public Date getDate_reception() {
        return date_reception;
    }

    public void setDate_reception(Date date_reception) {
        this.date_reception = date_reception;
    }

    public StatutCommande getStatut() {
        return statut;
    }

    public void setStatut(StatutCommande statut) {
        this.statut = statut;
    }

    public int getId_commande() {
        return id_commande;
    }

    public void setId_commande(int id_commande) {
        this.id_commande = id_commande;
    }

    public double getMontant_total() {
        return montant_total;
    }

    public void setMontant_total(double montant_total) {
        this.montant_total = montant_total;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public List<LigneCommande> getLignes() {
        return lignes;
    }

    public void setLignes(List<LigneCommande> lignes) {
        this.lignes = lignes;
    }
}

