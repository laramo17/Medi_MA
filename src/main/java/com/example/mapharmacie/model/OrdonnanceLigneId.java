package com.example.mapharmacie.model;

import java.io.Serializable;
import java.util.Objects;

public class OrdonnanceLigneId implements Serializable {
    private int ordonnance;
    private int medicament;

    public OrdonnanceLigneId() {}

    public OrdonnanceLigneId(int ordonnance, int medicament) {
        this.ordonnance = ordonnance;
        this.medicament = medicament;
    }

    public int getOrdonnance() {
        return ordonnance;
    }

    public void setOrdonnance(int ordonnance) {
        this.ordonnance = ordonnance;
    }

    public int getMedicament() {
        return medicament;
    }

    public void setMedicament(int medicament) {
        this.medicament = medicament;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof OrdonnanceLigneId)) return false;
        OrdonnanceLigneId that = (OrdonnanceLigneId) o;
        return ordonnance == that.ordonnance && medicament == that.medicament;
    }

    @Override
    public int hashCode() {
        return Objects.hash(ordonnance, medicament);
    }
}

