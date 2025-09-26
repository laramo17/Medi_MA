package com.example.mapharmacie.model;

import com.example.mapharmacie.model.Tenant;
import jakarta.persistence.*;

@Entity
@Table(name = "medicaments")
public class Medicament {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column(name = "statut_amm")
    private String statutAmm;

    @Column(name = "statut_commercialisation")
    private String statutCommercialisation;

    @Column(name = "specialite")
    private String specialite;

    @Column(name = "dosage")
    private String dosage;

    @Column(name = "forme")
    private String forme;

    @Column(name = "presentation")
    private String presentation;

    @Column(name = "pp_gn")
    private String ppGn;

    @Column(name = "substance_active", length = 1000)
    private String substanceActive;

    @Column(name = "classe_therapeutique")
    private String classeTherapeutique;

    @Column(name = "epi")
    private String epi;

    @Column(name = "ppv")
    private double ppv;

    @Column(name = "ph")
    private String ph;

    @Column(name = "pfht")
    private String pfht;

    @Column(name = "code")
    private String code;

    @Column(name = "tva")
    private String tva;

    @Column(name = "quantite_stock")
    private int quantiteStock;

    @ManyToOne
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    
    public Medicament() {}

    
    public Medicament(String statutAmm, String statutCommercialisation, String specialite, String dosage, String forme,
                      String presentation, String ppGn, String substanceActive, String classeTherapeutique,
                      String epi, double ppv, String ph, String pfht, String code, String tva) {
        this.statutAmm = statutAmm;
        this.statutCommercialisation = statutCommercialisation;
        this.specialite = specialite;
        this.dosage = dosage;
        this.forme = forme;
        this.presentation = presentation;
        this.ppGn = ppGn;
        this.substanceActive = substanceActive;
        this.classeTherapeutique = classeTherapeutique;
        this.epi = epi;
        this.ppv = ppv;
        this.ph = ph;
        this.pfht = pfht;
        this.code = code;
        this.tva = tva;
        this.quantiteStock = 0; // Default stock
    }

    // ✅ Getters & Setters

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getStatutAmm() {
        return statutAmm;
    }

    public void setStatutAmm(String statutAmm) {
        this.statutAmm = statutAmm;
    }

    public String getStatutCommercialisation() {
        return statutCommercialisation;
    }

    public void setStatutCommercialisation(String statutCommercialisation) {
        this.statutCommercialisation = statutCommercialisation;
    }

    public String getSpecialite() {
        return specialite;
    }

    public void setSpecialite(String specialite) {
        this.specialite = specialite;
    }

    public String getDosage() {
        return dosage;
    }

    public void setDosage(String dosage) {
        this.dosage = dosage;
    }

    public String getForme() {
        return forme;
    }

    public void setForme(String forme) {
        this.forme = forme;
    }

    public String getPresentation() {
        return presentation;
    }

    public void setPresentation(String presentation) {
        this.presentation = presentation;
    }

    public String getPpGn() {
        return ppGn;
    }

    public void setPpGn(String ppGn) {
        this.ppGn = ppGn;
    }

    public String getSubstanceActive() {
        return substanceActive;
    }

    public void setSubstanceActive(String substanceActive) {
        this.substanceActive = substanceActive;
    }

    public String getClasseTherapeutique() {
        return classeTherapeutique;
    }

    public void setClasseTherapeutique(String classeTherapeutique) {
        this.classeTherapeutique = classeTherapeutique;
    }

    public String getEpi() {
        return epi;
    }

    public void setEpi(String epi) {
        this.epi = epi;
    }

    public double getPpv() {
        return ppv;
    }

    public void setPpv(double ppv) {
        this.ppv = ppv;
    }

    public String getPh() {
        return ph;
    }

    public void setPh(String ph) {
        this.ph = ph;
    }

    public String getPfht() {
        return pfht;
    }

    public void setPfht(String pfht) {
        this.pfht = pfht;
    }

    public double getPfhtAsDouble() {
        try {
            if (pfht == null || pfht.trim().isEmpty()) {
                return 0.0;
            }
            return Double.parseDouble(pfht.replace(",", "."));
        } catch (NumberFormatException e) {
            return 0.0;
        }
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getTva() {
        return tva;
    }

    public void setTva(String tva) {
        this.tva = tva;
    }

    public int getQuantiteStock() {
        return quantiteStock;
    }

    public void setQuantiteStock(int quantiteStock) {
        this.quantiteStock = quantiteStock;
    }

    public boolean isLowStock() {
        return quantiteStock > 0 && quantiteStock <= 5; // Consider low stock if between 1 and 5
    }

    public boolean isOutOfStock() {
        return quantiteStock <= 0;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }
}
