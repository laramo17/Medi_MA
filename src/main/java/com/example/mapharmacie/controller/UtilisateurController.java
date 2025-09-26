package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.model.Enum.Role;
import com.example.mapharmacie.repository.UtilisateurRepository;
import com.example.mapharmacie.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/utilisateurs")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class UtilisateurController {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    public List<Utilisateur> getAllUtilisateurs(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            return utilisateurRepository.findByTenant(currentUser.getTenant());
        }
        return List.of();
    }

    @GetMapping("/{id}")
    public Utilisateur getUtilisateur(@PathVariable int id) {
        return utilisateurRepository.findById(id).orElse(null);
    }

    @PostMapping
    public ResponseEntity<?> createUtilisateur(@RequestBody Map<String, Object> userData, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if email already exists
            String email = (String) userData.get("email");
            Utilisateur existingUser = utilisateurRepository.findByEmail(email);
            if (existingUser != null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Un utilisateur avec cet email existe déjà");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Create new user
            Utilisateur utilisateur = new Utilisateur();
            utilisateur.setNom((String) userData.get("nom"));
            utilisateur.setEmail(email);
            utilisateur.setMot_de_passe((String) userData.get("mot_de_passe"));
            utilisateur.setTenant(currentUser.getTenant()); // Set tenant from current user
            
            // Handle role conversion
            String roleStr = (String) userData.get("role");
            Role role = Role.fromString(roleStr);
            utilisateur.setRole(role);
            
            Utilisateur savedUser = utilisateurRepository.save(utilisateur);
            return ResponseEntity.ok(savedUser);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la création de l'utilisateur: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginRequest) {
        String email = loginRequest.get("email");
        String password = loginRequest.get("password");
        
        if (email == null || password == null) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Email et mot de passe requis");
            return ResponseEntity.badRequest().body(error);
        }
        
        Utilisateur user = utilisateurRepository.findByEmail(email);
        if (user == null) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Email non trouvé");
            return ResponseEntity.badRequest().body(error);
        }
        
        if (!user.getMot_de_passe().equals(password)) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Mot de passe incorrect");
            return ResponseEntity.badRequest().body(error);
        }
        
        // Generate JWT token
        String token = JwtUtil.generateToken(user.getEmail());
        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("user", user);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public void deleteUtilisateur(@PathVariable int id) {
        utilisateurRepository.deleteById(id);
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearAllUsers() {
        try {
            utilisateurRepository.deleteAll();
            Map<String, String> response = new HashMap<>();
            response.put("message", "Tous les utilisateurs ont été supprimés");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la suppression: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
