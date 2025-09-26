package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.DossierRemboursement;
import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.repository.DossierRemboursementRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dossiers")
public class DossierRemboursementController {

    @Autowired
    private DossierRemboursementRepository dossierRepository;
    
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    public List<DossierRemboursement> getAll(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            return dossierRepository.findByTenant(currentUser.getTenant());
        }
        return List.of();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody DossierRemboursement d, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            d.setTenant(currentUser.getTenant());
            DossierRemboursement saved = dossierRepository.save(d);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la création du dossier: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{id}")
    public DossierRemboursement getById(@PathVariable int id) {
        return dossierRepository.findById(id).orElse(null);
    }

//    @PutMapping("/{id}")
//    public DossierRemboursement update(@PathVariable int id, @RequestBody DossierRemboursement d) {
//        d.setId_dossier(id);
//        return dossierRepository.save(d);
//    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable int id) {
        dossierRepository.deleteById(id);
    }
}
