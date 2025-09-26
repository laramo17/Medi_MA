package com.example.mapharmacie.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.example.mapharmacie.model.Tenant;
import jakarta.persistence.*;
import java.util.Date;

@Entity
@Table(name = "Vente")
public class Vente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id_vente;

    @ManyToOne
    @JoinColumn(name = "id_client")
    private Client client;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_utilisateur")
    private Utilisateur utilisateur;

    @ManyToOne
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Temporal(TemporalType.TIMESTAMP)
    private Date date_vente;

    private double total;
    private double reduction;
    
    @Transient
    @JsonIgnore
    private java.util.List<LigneVente> lignes;

    public Vente() {}

    public Vente(int id_vente, Client client, Utilisateur utilisateur, Date date_vente, double total, double reduction) {
        this.id_vente = id_vente;
        this.client = client;
        this.utilisateur = utilisateur;
        this.date_vente = date_vente;
        this.total = total;
        this.reduction = reduction;
    }

    public Client getClient() {
        return client;
    }

    public void setClient(Client client) {
        this.client = client;
    }

    public Utilisateur getUtilisateur() {
        return utilisateur;
    }

    public void setUtilisateur(Utilisateur utilisateur) {
        this.utilisateur = utilisateur;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public Date getDate_vente() {
        return date_vente;
    }

    public void setDate_vente(Date date_vente) {
        this.date_vente = date_vente;
    }

    public double getTotal() {
        return total;
    }

    public void setTotal(double total) {
        this.total = total;
    }

    public double getReduction() {
        return reduction;
    }

    public void setReduction(double reduction) {
        this.reduction = reduction;
    }

    public int getId_vente() {
        return id_vente;
    }

    public void setId_vente(int id_vente) {
        this.id_vente = id_vente;
    }
    
    public java.util.List<LigneVente> getLignes() {
        return lignes;
    }
    
    public void setLignes(java.util.List<LigneVente> lignes) {
        this.lignes = lignes;
    }
}

