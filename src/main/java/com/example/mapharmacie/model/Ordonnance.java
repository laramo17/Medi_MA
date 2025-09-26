package com.example.mapharmacie.model;

import jakarta.persistence.*;
import java.util.Date;

@Entity
@Table(name = "Ordonnance")
public class Ordonnance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id_ordonnance;

    @ManyToOne
    @JoinColumn(name = "id_client", nullable = false)
    private Client client;

    @ManyToOne
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Temporal(TemporalType.DATE)
    private Date date_ordonnance;

    private String prescripteur;
    private String fichier_scan;

    public Ordonnance() {}

    public Ordonnance(int id_ordonnance, Client client, Date date_ordonnance, String prescripteur, String fichier_scan) {
        this.id_ordonnance = id_ordonnance;
        this.client = client;
        this.date_ordonnance = date_ordonnance;
        this.prescripteur = prescripteur;
        this.fichier_scan = fichier_scan;
    }

    public int getId_ordonnance() {
        return id_ordonnance;
    }

    public void setId_ordonnance(int id_ordonnance) {
        this.id_ordonnance = id_ordonnance;
    }

    public Client getClient() {
        return client;
    }

    public void setClient(Client client) {
        this.client = client;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public Date getDate_ordonnance() {
        return date_ordonnance;
    }

    public void setDate_ordonnance(Date date_ordonnance) {
        this.date_ordonnance = date_ordonnance;
    }

    public String getPrescripteur() {
        return prescripteur;
    }

    public void setPrescripteur(String prescripteur) {
        this.prescripteur = prescripteur;
    }

    public String getFichier_scan() {
        return fichier_scan;
    }

    public void setFichier_scan(String fichier_scan) {
        this.fichier_scan = fichier_scan;
    }
}

