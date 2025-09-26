package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.Vente;
import com.example.mapharmacie.model.VenteDTO;
import com.example.mapharmacie.model.Client;
import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.model.Medicament;
import com.example.mapharmacie.model.LigneVente;
import com.example.mapharmacie.model.Caisse;
import com.example.mapharmacie.repository.VenteRepository;
import com.example.mapharmacie.repository.ClientRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import com.example.mapharmacie.repository.MedicamentRepository;
import com.example.mapharmacie.repository.LigneVenteRepository;
import com.example.mapharmacie.repository.CaisseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.security.Principal;

@RestController
@RequestMapping("/ventes")
public class VenteController {

    @Autowired
    private VenteRepository venteRepository;
    @Autowired
    private ClientRepository clientRepository;
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    @Autowired
    private MedicamentRepository medicamentRepository;
    @Autowired
    private LigneVenteRepository ligneVenteRepository;
    @Autowired
    private CaisseRepository caisseRepository;

    @GetMapping
    public List<Vente> getAll(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            return venteRepository.findByTenant(currentUser.getTenant());
        }
        return List.of();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> venteData, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Create new vente
            Vente vente = new Vente();
            vente.setDate_vente(new java.sql.Date(System.currentTimeMillis()));
            vente.setTenant(currentUser.getTenant());
            vente.setUtilisateur(currentUser);
            
            // Set client if provided
            Integer clientId = (Integer) venteData.get("clientId");
            if (clientId != null) {
                Client client = clientRepository.findById(clientId).orElse(null);
                if (client != null) {
                    // Check if client belongs to current user's tenant
                    if (!client.getTenant().getId().equals(currentUser.getTenant().getId())) {
                        Map<String, String> error = new HashMap<>();
                        error.put("message", "Accès non autorisé à ce client");
                        return ResponseEntity.status(403).body(error);
                    }
                    vente.setClient(client);
                }
            }
            
            // Save vente first to get ID
            Vente savedVente = venteRepository.save(vente);
            
            // Process lignes and calculate total
            double totalMontant = 0;
            if (venteData.get("lignes") != null) {
                List<Map<String, Object>> lignesData = (List<Map<String, Object>>) venteData.get("lignes");
                for (Map<String, Object> ligneData : lignesData) {
                    Integer medicamentId = (Integer) ligneData.get("medicamentId");
                    Integer quantite = (Integer) ligneData.get("quantite");
                    
                    if (medicamentId != null && quantite != null) {
                        Medicament medicament = medicamentRepository.findById(medicamentId).orElse(null);
                        if (medicament != null) {
                            // Check if medicament belongs to current user's tenant
                            if (!medicament.getTenant().getId().equals(currentUser.getTenant().getId())) {
                                Map<String, String> error = new HashMap<>();
                                error.put("message", "Accès non autorisé à ce médicament");
                                return ResponseEntity.status(403).body(error);
                            }
                            
                            // Check stock
                            if (medicament.getQuantiteStock() < quantite) {
                                Map<String, String> error = new HashMap<>();
                                error.put("message", "Stock insuffisant pour " + medicament.getSpecialite());
                                return ResponseEntity.badRequest().body(error);
                            }
                            
                            // Calculate price (use PPV, if it's 0 or negative, use a default price)
                            double prixUnitaire = medicament.getPpv() > 0 ? medicament.getPpv() : 0.0;
                            
                            // Create ligne
                            LigneVente ligne = new LigneVente();
                            ligne.setVente(savedVente);
                            ligne.setMedicament(medicament);
                            ligne.setQuantite(quantite);
                            ligne.setPrix_unitaire(prixUnitaire);
                            ligne.setSous_total(quantite * prixUnitaire);
                            
                            ligneVenteRepository.save(ligne);
                            totalMontant += ligne.getSous_total();
                            
                            // Update stock
                            medicament.setQuantiteStock(medicament.getQuantiteStock() - quantite);
                            medicamentRepository.save(medicament);
                            

                        }
                    }
                }
            }
            
            // Update vente with total
            savedVente.setTotal(totalMontant);
            venteRepository.save(savedVente);
            
            // Update caisse
            List<Caisse> allCaisses = caisseRepository.findByTenant(currentUser.getTenant());
            Caisse caisse;
            if (allCaisses.isEmpty()) {
                caisse = new Caisse(totalMontant, new java.util.Date(), "Vente ID: " + savedVente.getId_vente());
                caisse.setTenant(currentUser.getTenant());
            } else {
                // Get the latest caisse record
                Caisse latestCaisse = allCaisses.get(allCaisses.size() - 1);
                double newSolde = latestCaisse.getSolde() + totalMontant;
                caisse = new Caisse(newSolde, new java.util.Date(), "Vente ID: " + savedVente.getId_vente());
                caisse.setTenant(currentUser.getTenant());
            }
            caisseRepository.save(caisse);
            
            return ResponseEntity.ok(savedVente);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la création de la vente: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable int id, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Vente vente = venteRepository.findById(id).orElse(null);
            if (vente == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Vente non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if vente belongs to current user's tenant
            if (!vente.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette vente");
                return ResponseEntity.status(403).body(error);
            }
            
            return ResponseEntity.ok(vente);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la récupération de la vente: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

//    @PutMapping("/{id}")
//    public Vente update(@PathVariable int id, @RequestBody Vente v) {
//        v.setId_vente(id);
//        return venteRepository.save(v);
//    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable int id, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Vente vente = venteRepository.findById(id).orElse(null);
            if (vente == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Vente non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if vente belongs to current user's tenant
            if (!vente.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette vente");
                return ResponseEntity.status(403).body(error);
            }
            
            venteRepository.deleteById(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la suppression de la vente: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
}
