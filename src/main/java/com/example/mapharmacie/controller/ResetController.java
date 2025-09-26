package com.example.mapharmacie.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.mapharmacie.repository.UtilisateurRepository;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/reset")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class ResetController {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @PostMapping("/all")
    public ResponseEntity<?> resetAllData() {
        try {
            // Clear all users
            utilisateurRepository.deleteAll();
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Toutes les données ont été supprimées avec succès");
            response.put("status", "success");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la suppression: " + e.getMessage());
            error.put("status", "error");
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/status")
    public ResponseEntity<?> getDataStatus() {
        try {
            long userCount = utilisateurRepository.count();
            
            Map<String, Object> response = new HashMap<>();
            response.put("userCount", userCount);
            response.put("message", "Statut des données récupéré");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la récupération du statut: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
} 