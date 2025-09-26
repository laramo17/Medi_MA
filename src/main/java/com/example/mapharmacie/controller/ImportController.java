package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.Tenant;
import com.example.mapharmacie.repository.TenantRepository;
import com.example.mapharmacie.services.CsvImportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/import")
public class ImportController {

    @Autowired
    private CsvImportService csvImportService;
    
    @Autowired
    private TenantRepository tenantRepository;

    @GetMapping
    public String importCsv() {
        String path = "D:\\medicaments_tries.csv";
        // For backward compatibility, import for all tenants
        for (Tenant tenant : tenantRepository.findAll()) {
            csvImportService.importCsv(path, tenant);
        }
        return "Import des medicaments terminé pour tous les tenants !";
    }

    @GetMapping("/fournisseurs")
    public String importFournisseursCsv() {
        String path = "D:\\fournisseur_data_medi.csv";
        // For backward compatibility, import for all tenants
        for (Tenant tenant : tenantRepository.findAll()) {
            csvImportService.importFournisseursCsv(path, tenant);
        }
        return "Import des fournisseurs terminé pour tous les tenants !";
    }
    
    @PostMapping("/tenant/{tenantId}")
    public ResponseEntity<?> importForSpecificTenant(@PathVariable Long tenantId) {
        try {
            Tenant tenant = tenantRepository.findById(tenantId).orElse(null);
            if (tenant == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            csvImportService.importInitialDataForTenant(tenant);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Import terminé pour le tenant: " + tenant.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de l'import: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @PostMapping("/all-tenants")
    public ResponseEntity<?> importForAllTenants() {
        try {
            List<Tenant> tenants = tenantRepository.findAll();
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Import en cours pour tous les tenants...");
            response.put("tenantsCount", tenants.size());
            
            int successCount = 0;
            int errorCount = 0;
            
            for (Tenant tenant : tenants) {
                try {
                    csvImportService.importInitialDataForTenant(tenant);
                    successCount++;
                } catch (Exception e) {
                    errorCount++;
                    System.out.println("❌ Erreur import pour tenant " + tenant.getName() + ": " + e.getMessage());
                }
            }
            
            response.put("successCount", successCount);
            response.put("errorCount", errorCount);
            response.put("message", "Import terminé. Succès: " + successCount + ", Erreurs: " + errorCount);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de l'import global: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @GetMapping("/tenants")
    public ResponseEntity<?> getAllTenants() {
        try {
            List<Tenant> tenants = tenantRepository.findAll();
            Map<String, Object> response = new HashMap<>();
            response.put("tenants", tenants);
            response.put("count", tenants.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la récupération des tenants: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
