package com.example.mapharmacie.model;
import com.example.mapharmacie.model.Enum.StatutRemboursement;
import com.example.mapharmacie.model.Tenant;
import jakarta.persistence.*;
import java.util.Date;

@Entity
@Table(name = "DossierRemboursement")
public class DossierRemboursement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id_dossier;

    @ManyToOne
    @JoinColumn(name = "id_vente")
    private Vente vente;

    @ManyToOne
    @JoinColumn(name = "id_client")
    private Client client;

    @ManyToOne
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Temporal(TemporalType.DATE)
    private Date date_depot;

    @Temporal(TemporalType.DATE)
    private Date date_remboursement;

    private double montant_total;
    private double montant_rembourse;

    @Enumerated(EnumType.STRING)
    private StatutRemboursement statut;

    public DossierRemboursement() {}

    public DossierRemboursement(int id_dossier, Vente vente, Client client, Date date_depot, Date date_remboursement,
                                double montant_total, double montant_rembourse, StatutRemboursement statut) {
        this.id_dossier = id_dossier;
        this.vente = vente;
        this.client = client;
        this.date_depot = date_depot;
        this.date_remboursement = date_remboursement;
        this.montant_total = montant_total;
        this.montant_rembourse = montant_rembourse;
        this.statut = statut;
    }

    // Getters & Setters
    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }
}

