package com.example.mapharmacie.model;

import com.example.mapharmacie.model.Tenant;
import jakarta.persistence.*;
import java.util.Date;

@Entity
@Table(name = "Caisse")
public class Caisse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id_caisse;

    @Column(nullable = false)
    private double solde;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "derniere_mise_a_jour")
    private Date derniereMiseAJour;

    @Column(length = 255)
    private String description;

    @ManyToOne
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    public Caisse() {}

    public Caisse(double solde, Date derniereMiseAJour, String description) {
        this.solde = solde;
        this.derniereMiseAJour = derniereMiseAJour;
        this.description = description;
    }

    public int getId_caisse() {
        return id_caisse;
    }

    public void setId_caisse(int id_caisse) {
        this.id_caisse = id_caisse;
    }

    public double getSolde() {
        return solde;
    }

    public void setSolde(double solde) {
        this.solde = solde;
    }

    public Date getDerniereMiseAJour() {
        return derniereMiseAJour;
    }

    public void setDerniereMiseAJour(Date derniereMiseAJour) {
        this.derniereMiseAJour = derniereMiseAJour;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }
} 