package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.Ordonnance;
import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.repository.OrdonnanceRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ordonnances")
public class OrdonnanceController {

    @Autowired
    private OrdonnanceRepository ordonnanceRepository;
    
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    public List<Ordonnance> getAll(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            return ordonnanceRepository.findByTenant(currentUser.getTenant());
        }
        return List.of();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Ordonnance o, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            o.setTenant(currentUser.getTenant());
            Ordonnance saved = ordonnanceRepository.save(o);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la création de l'ordonnance: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{id}")
    public Ordonnance getById(@PathVariable int id) {
        return ordonnanceRepository.findById(id).orElse(null);
    }

//    @PutMapping("/{id}")
//    public Ordonnance update(@PathVariable int id, @RequestBody Ordonnance o) {
//        o.setId_ordonnance(id);
//        return ordonnanceRepository.save(o);
//    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable int id) {
        ordonnanceRepository.deleteById(id);
    }
}
