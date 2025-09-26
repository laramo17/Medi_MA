package com.example.mapharmacie.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.io.Serializable;
import java.util.Objects;

public class LigneVenteId implements Serializable {
    private int vente;
    private int medicament;

    public LigneVenteId() {}

    public LigneVenteId(int vente, int medicament) {
        this.vente = vente;
        this.medicament = medicament;
    }

    @JsonProperty("vente")
    public int getVente() {
        return vente;
    }

    public void setVente(int vente) {
        this.vente = vente;
    }

    @JsonProperty("medicament")
    public int getMedicament() {
        return medicament;
    }

    public void setMedicament(int medicament) {
        this.medicament = medicament;
    }


    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof LigneVenteId)) return false;
        LigneVenteId that = (LigneVenteId) o;
        return vente == that.vente && medicament == that.medicament;
    }

    @Override
    public int hashCode() {
        return Objects.hash(vente, medicament);
    }
}
