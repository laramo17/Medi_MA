package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.Tenant;
import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.model.Enum.Role;
import com.example.mapharmacie.repository.TenantRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import com.example.mapharmacie.services.CsvImportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/tenants")
public class TenantController {

    @Autowired
    private TenantRepository tenantRepository;
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    @Autowired
    private CsvImportService csvImportService;

    public static class TenantSignupRequest {
        public String pharmacyName;
        public String nom;
        public String email;
        public String mot_de_passe;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerTenantAndAdmin(@RequestBody TenantSignupRequest request) {
        try {
            // Check if tenant or user already exists
            if (tenantRepository.findByName(request.pharmacyName).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Pharmacy name already exists"));
            }
            if (utilisateurRepository.findByEmail(request.email) != null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Email already exists"));
            }
            
            // Create Tenant
            Tenant tenant = new Tenant();
            tenant.setName(request.pharmacyName);
            tenant.setEmail(request.email); // Optional: store contact email
            tenant = tenantRepository.save(tenant);
            
            // Create Admin User
            Utilisateur admin = new Utilisateur();
            admin.setNom(request.nom);
            admin.setEmail(request.email);
            admin.setMot_de_passe(request.mot_de_passe); // TODO: hash password in production
            admin.setRole(Role.admin);
            admin.setTenant(tenant);
            utilisateurRepository.save(admin);
            
            // Automatically import initial data for the new tenant
            try {
                System.out.println("🚀 Import automatique des données pour le nouveau tenant: " + tenant.getName());
                csvImportService.importInitialDataForTenant(tenant);
                System.out.println("✅ Import automatique terminé pour le tenant: " + tenant.getName());
            } catch (Exception e) {
                System.out.println("⚠️ Erreur lors de l'import automatique pour le tenant " + tenant.getName() + ": " + e.getMessage());
                // Don't fail the signup if import fails
            }
            
            return ResponseEntity.ok(Map.of("success", true, "tenantId", tenant.getId()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Erreur lors de la création: " + e.getMessage()));
        }
    }
} 