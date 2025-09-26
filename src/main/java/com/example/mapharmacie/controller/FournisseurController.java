package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.Fournisseur;
import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.repository.FournisseurRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/fournisseurs")
public class FournisseurController {

    @Autowired
    private FournisseurRepository fournisseurRepository;
    
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    public List<Fournisseur> getAll(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            return fournisseurRepository.findByTenant(currentUser.getTenant());
        }
        return List.of();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Fournisseur fournisseur, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Validate required fields
            if (fournisseur.getNom() == null || fournisseur.getNom().trim().isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Nom du fournisseur requis");
                return ResponseEntity.badRequest().body(error);
            }

            if (fournisseur.getVille() == null || fournisseur.getVille().trim().isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Ville du fournisseur requise");
                return ResponseEntity.badRequest().body(error);
            }

            if (fournisseur.getTelephone() == null || fournisseur.getTelephone().trim().isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Téléphone du fournisseur requis");
                return ResponseEntity.badRequest().body(error);
            }

            fournisseur.setTenant(currentUser.getTenant());
            Fournisseur saved = fournisseurRepository.save(fournisseur);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la création du fournisseur: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{id}")
    public Fournisseur getById(@PathVariable int id) {
        return fournisseurRepository.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable int id, @RequestBody Fournisseur fournisseur, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            fournisseur.setId_fournisseur(id);
            fournisseur.setTenant(currentUser.getTenant());
            Fournisseur saved = fournisseurRepository.save(fournisseur);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la mise à jour du fournisseur: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable int id) {
        try {
            if (!fournisseurRepository.existsById(id)) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Fournisseur non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            fournisseurRepository.deleteById(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Fournisseur supprimé avec succès");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la suppression du fournisseur: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
