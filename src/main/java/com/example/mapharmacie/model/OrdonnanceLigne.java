package com.example.mapharmacie.model;

import jakarta.persistence.*;
import java.io.Serializable;

@Entity
@Table(name = "OrdonnanceLigne")
@IdClass(OrdonnanceLigneId.class)
public class OrdonnanceLigne implements Serializable {

    @Id
    @ManyToOne
    @JoinColumn(name = "id_ordonnance")
    private Ordonnance ordonnance;

    @Id
    @ManyToOne
    @JoinColumn(name = "id_medicament")
    private Medicament medicament;

    private String posologie;
    private String duree;
    private String frequence;

    public OrdonnanceLigne() {}

    public OrdonnanceLigne(Ordonnance ordonnance, Medicament medicament, String posologie, String duree, String frequence) {
        this.ordonnance = ordonnance;
        this.medicament = medicament;
        this.posologie = posologie;
        this.duree = duree;
        this.frequence = frequence;
    }

    public Ordonnance getOrdonnance() {
        return ordonnance;
    }

    public void setOrdonnance(Ordonnance ordonnance) {
        this.ordonnance = ordonnance;
    }

    public Medicament getMedicament() {
        return medicament;
    }

    public void setMedicament(Medicament medicament) {
        this.medicament = medicament;
    }

    public String getPosologie() {
        return posologie;
    }

    public void setPosologie(String posologie) {
        this.posologie = posologie;
    }

    public String getDuree() {
        return duree;
    }

    public void setDuree(String duree) {
        this.duree = duree;
    }

    public String getFrequence() {
        return frequence;
    }

    public void setFrequence(String frequence) {
        this.frequence = frequence;
    }
}

