package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.Medicament;
import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.repository.MedicamentRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/medicaments")
public class MedicamentController {

    @Autowired
    private MedicamentRepository medicamentRepository;
    
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    public List<Medicament> getAll(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            return medicamentRepository.findByTenant(currentUser.getTenant());
        }
        return List.of();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Medicament m, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            m.setTenant(currentUser.getTenant());
            Medicament saved = medicamentRepository.save(m);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la création du médicament: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{id}")
    public Medicament getById(@PathVariable int id) {
        return medicamentRepository.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable int id, @RequestBody Medicament m, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            m.setId(id);
            m.setTenant(currentUser.getTenant());
            Medicament saved = medicamentRepository.save(m);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la mise à jour du médicament: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}/stock")
    public ResponseEntity<?> updateStock(@PathVariable int id, @RequestBody java.util.Map<String, Integer> request, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Medicament medicament = medicamentRepository.findById(id).orElse(null);
            if (medicament == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Médicament non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Integer newStock = request.get("quantiteStock");
            if (newStock != null) {
                medicament.setQuantiteStock(newStock);
                medicamentRepository.save(medicament);
                return ResponseEntity.ok(medicament);
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Quantité de stock requise");
                return ResponseEntity.badRequest().body(error);
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la mise à jour du stock: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable int id) {
        medicamentRepository.deleteById(id);
    }

    @GetMapping("/low-stock")
    public List<Medicament> getLowStock(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            return medicamentRepository.findByTenantAndQuantiteStockBetween(currentUser.getTenant(), 1, 10);
        }
        return List.of();
    }

    @GetMapping("/out-of-stock")
    public List<Medicament> getOutOfStock(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            return medicamentRepository.findByTenantAndQuantiteStock(currentUser.getTenant(), 0);
        }
        return List.of();
    }

    @GetMapping("/stock-status")
    public ResponseEntity<?> getStockStatus(Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            List<Medicament> allMedicaments = medicamentRepository.findByTenant(currentUser.getTenant());
            long totalMedicaments = allMedicaments.size();
            long outOfStock = allMedicaments.stream().filter(m -> m.getQuantiteStock() == 0).count();
            long lowStock = allMedicaments.stream().filter(m -> m.getQuantiteStock() > 0 && m.getQuantiteStock() <= 10).count();
            
            Map<String, Object> status = new HashMap<>();
            status.put("total", totalMedicaments);
            status.put("outOfStock", outOfStock);
            status.put("lowStock", lowStock);
            status.put("inStock", totalMedicaments - outOfStock - lowStock);
            
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la récupération du statut des stocks: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
