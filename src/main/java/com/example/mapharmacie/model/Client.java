package com.example.mapharmacie.model;

import com.example.mapharmacie.model.Tenant;
import jakarta.persistence.*;
import java.util.Date;

@Entity
@Table(name = "Client")
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id_client;

    private String nom;
    private String prenom;

    @Temporal(TemporalType.DATE)
    private Date date_naissance;

    private String telephone;

    @Column(columnDefinition = "TEXT")
    private String adresse;

    private String email;

    @ManyToOne
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    public Client() {
    }

    public Client(int id_client, String nom, String prenom, Date date_naissance, String telephone, String adresse, String email) {
        this.id_client = id_client;
        this.nom = nom;
        this.prenom = prenom;
        this.date_naissance = date_naissance;
        this.telephone = telephone;
        this.adresse = adresse;
        this.email = email;
    }

    public int getId_client() {
        return id_client;
    }

    public void setId_client(int id_client) {
        this.id_client = id_client;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    public Date getDate_naissance() {
        return date_naissance;
    }

    public void setDate_naissance(Date date_naissance) {
        this.date_naissance = date_naissance;
    }

    public String getTelephone() {
        return telephone;
    }

    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }

    public String getAdresse() {
        return adresse;
    }

    public void setAdresse(String adresse) {
        this.adresse = adresse;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }
}
