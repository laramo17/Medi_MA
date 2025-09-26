package com.example.mapharmacie.services;

import com.example.mapharmacie.model.Medicament;
import com.example.mapharmacie.model.Fournisseur;
import com.example.mapharmacie.model.Tenant;
import com.example.mapharmacie.repository.MedicamentRepository;
import com.example.mapharmacie.repository.FournisseurRepository;
import com.opencsv.CSVReader;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.FileReader;
import java.nio.charset.StandardCharsets;
import java.io.InputStreamReader;
import java.io.FileInputStream;
import java.util.ArrayList;
import java.util.List;

@Service
public class CsvImportService {

    @Autowired
    private MedicamentRepository medicamentRepository;

    @Autowired
    private FournisseurRepository fournisseurRepository;

    public void importCsv(String filePath, Tenant tenant) {
        try (CSVReader reader = new CSVReader(
                new InputStreamReader(new FileInputStream(filePath), StandardCharsets.UTF_8))) {

            String[] line;
            boolean isFirstLine = true;
            List<Medicament> medicaments = new ArrayList<>();

            while ((line = reader.readNext()) != null) {
                if (isFirstLine) {
                    isFirstLine = false;
                    continue;
                }

                Medicament m = new Medicament(
                        line[0], // statutAmm
                        line[1], // statutCommercialisation
                        line[2], // specialite
                        line[3], // dosage
                        line[4], // forme
                        line[5], // presentation
                        line[6], // ppGn
                        line[7], // substanceActive
                        line[8], // classeTherapeutique
                        line[9], // epi
                        parseDouble(line[10]), // ppv
                        line[11], // ph
                        line[12], // pfht
                        line[13], // code
                        line[14]  // tva
                );
                m.setTenant(tenant); // Set tenant for the medicament
                medicaments.add(m);
            }

            medicamentRepository.saveAll(medicaments);
            System.out.println("✅ Données importées avec succès pour le tenant: " + tenant.getName() + " !");

        } catch (Exception e) {
            System.out.println("❌ Erreur pendant l'import : " + e.getMessage());
        }
    }

    public void importFournisseursCsv(String filePath, Tenant tenant) {
        try (CSVReader reader = new CSVReader(
                new InputStreamReader(new FileInputStream(filePath), StandardCharsets.UTF_8))) {

            String[] line;
            boolean isFirstLine = true;
            List<Fournisseur> fournisseurs = new ArrayList<>();

            while ((line = reader.readNext()) != null) {
                if (isFirstLine) {
                    isFirstLine = false;
                    System.out.println("📋 En-têtes CSV détectés: " + String.join(", ", line));
                    continue;
                }

                // Debug: Print the current line structure
                System.out.println("📝 Ligne CSV: " + String.join(" | ", line) + " (longueur: " + line.length + ")");

                // Handle CSV with 6 columns: NOM, VILLE, ADRESSE, TEL, FAX, EMAIL
                // If there's a 7th column, it will be NOM PHARMACIEN RESPONSABLE
                String nom = line.length > 0 ? line[0] : "";
                String ville = line.length > 1 ? line[1] : "";
                String adresse = line.length > 2 ? line[2] : "";
                String telephone = line.length > 3 ? line[3] : "";
                String fax = line.length > 4 ? line[4] : "";
                String email = line.length > 5 ? line[5] : "";
                String nomPharmacienResponsable = line.length > 6 ? line[6] : "";

                Fournisseur f = new Fournisseur(
                        nom,
                        ville,
                        adresse,
                        telephone,
                        fax,
                        email,
                        nomPharmacienResponsable
                );
                f.setTenant(tenant); // Set tenant for the fournisseur
                fournisseurs.add(f);
            }

            fournisseurRepository.saveAll(fournisseurs);
            System.out.println("✅ Fournisseurs importés avec succès pour le tenant: " + tenant.getName() + " ! (" + fournisseurs.size() + " enregistrements)");

        } catch (Exception e) {
            System.out.println("❌ Erreur pendant l'import des fournisseurs : " + e.getMessage());
            e.printStackTrace(); // Add stack trace for better debugging
        }
    }

    // Method to import both medicaments and fournisseurs for a tenant
    public void importInitialDataForTenant(Tenant tenant) {
        System.out.println("🚀 Début de l'import des données initiales pour le tenant: " + tenant.getName());
        
        try {
            // Import medicaments
            String medicamentsPath = "D:\\medicaments_tries.csv";
            importCsv(medicamentsPath, tenant);
            
            // Import fournisseurs
            String fournisseursPath = "D:\\fournisseur_data_medi.csv";
            importFournisseursCsv(fournisseursPath, tenant);
            
            System.out.println("✅ Import complet terminé pour le tenant: " + tenant.getName());
        } catch (Exception e) {
            System.out.println("❌ Erreur lors de l'import des données initiales: " + e.getMessage());
        }
    }

    private double parseDouble(String value) {
        try {
            return Double.parseDouble(value.replace(",", "."));
        } catch (Exception e) {
            return 0.0;
        }
    }

    private String cleanPfhtValue(String value) {
        if (value == null || value.trim().isEmpty()) {
            return "0.0";
        }
        // Remplace les virgules par des points pour la cohérence
        return value.replace(",", ".");
    }
}
