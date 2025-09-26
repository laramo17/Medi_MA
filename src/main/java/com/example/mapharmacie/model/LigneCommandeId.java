package com.example.mapharmacie.model;

import java.io.Serializable;
import java.util.Objects;

public class LigneCommandeId implements Serializable {
    private int commande;
    private int medicament;

    public LigneCommandeId() {}

    public LigneCommandeId(int commande, int medicament) {
        this.commande = commande;
        this.medicament = medicament;
    }

    public int getCommande() {
        return commande;
    }

    public void setCommande(int commande) {
        this.commande = commande;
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
        if (!(o instanceof LigneCommandeId)) return false;
        LigneCommandeId that = (LigneCommandeId) o;
        return commande == that.commande && medicament == that.medicament;
    }

    @Override
    public int hashCode() {
        return Objects.hash(commande, medicament);
    }
}
