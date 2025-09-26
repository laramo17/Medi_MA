package com.example.mapharmacie.controller;
import com.example.mapharmacie.model.Client;
import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.repository.ClientRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/clients")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class ClientController {

    @Autowired
    private ClientRepository clientRepository;
    
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    public List<Client> getAllClients(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            return clientRepository.findByTenant(currentUser.getTenant());
        }
        return List.of(); // Return empty list if no tenant
    }

    @GetMapping("/{id}")
    public Client getClientById(@PathVariable int id) {
        return clientRepository.findById(id).orElse(null);
    }

    @PostMapping
    public ResponseEntity<?> createClient(@RequestBody Map<String, Object> clientData, Principal principal) {
        try {
            // Get current user and tenant
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if email already exists
            String email = (String) clientData.get("email");
            if (email != null) {
                // You might want to add email validation here
            }
            
            // Create new client
            Client client = new Client();
            client.setNom((String) clientData.get("nom"));
            client.setEmail(email);
            client.setTelephone((String) clientData.get("telephone"));
            client.setAdresse((String) clientData.get("adresse"));
            client.setTenant(currentUser.getTenant()); // Set the tenant
            
            // Handle date if provided
            if (clientData.get("date_naissance") != null) {
                try {
                    String dateStr = (String) clientData.get("date_naissance");
                    if (!dateStr.isEmpty()) {
                        java.sql.Date date = java.sql.Date.valueOf(dateStr);
                        client.setDate_naissance(date);
                    }
                } catch (Exception e) {
                    // Handle date parsing error
                }
            }
            
            Client savedClient = clientRepository.save(client);
            return ResponseEntity.ok(savedClient);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la création du client: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

//    @PutMapping("/{id}")
//    public Client updateClient(@PathVariable int id, @RequestBody Client updatedClient) {
//        updatedClient.setId_client(id);
//        return clientRepository.save(updatedClient);
//    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteClient(@PathVariable int id) {
        try {
            if (!clientRepository.existsById(id)) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Client non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            clientRepository.deleteById(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Client supprimé avec succès");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la suppression du client: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
