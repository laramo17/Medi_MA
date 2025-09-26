package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.Caisse;
import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.repository.CaisseRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Date;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/caisse")
public class CaisseController {

    @Autowired
    private CaisseRepository caisseRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    public List<Caisse> getAll() {
        return caisseRepository.findAll();
    }

    @GetMapping("/current")
    public ResponseEntity<Caisse> getCurrentCaisse(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser == null) {
            return ResponseEntity.status(401).build();
        }
        List<Caisse> all = caisseRepository.findByTenant(currentUser.getTenant());
        if (all.isEmpty()) {
            // If no caisse exists, create one with 0 balance
            Caisse caisse = new Caisse(0.0, new Date(), "Initialisation");
            caisse.setTenant(currentUser.getTenant());
            caisseRepository.save(caisse);
            return ResponseEntity.ok(caisse);
        }
        // Return the most recent (highest id)
        return ResponseEntity.ok(all.get(all.size() - 1));
    }

    @PostMapping
    public ResponseEntity<Caisse> create(@RequestBody Caisse caisse, Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser == null) {
            return ResponseEntity.status(401).build();
        }
        caisse.setDerniereMiseAJour(new Date());
        caisse.setTenant(currentUser.getTenant());
        Caisse saved = caisseRepository.save(caisse);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Caisse> update(@PathVariable int id, @RequestBody Caisse caisse) {
        Optional<Caisse> optional = caisseRepository.findById(id);
        if (optional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Caisse existing = optional.get();
        existing.setSolde(caisse.getSolde());
        existing.setDerniereMiseAJour(new Date());
        existing.setDescription(caisse.getDescription());
        Caisse saved = caisseRepository.save(existing);
        return ResponseEntity.ok(saved);
    }
    
    @GetMapping("/history")
    public List<Caisse> getHistory(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser == null || currentUser.getTenant() == null) {
            return List.of();
        }
        return caisseRepository.findByTenantOrderByDerniereMiseAJourDesc(currentUser.getTenant());
    }
} 