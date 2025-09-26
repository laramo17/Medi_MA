package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.*;
import com.example.mapharmacie.model.Enum.StatutCommande;
import com.example.mapharmacie.repository.CommandeRepository;
import com.example.mapharmacie.repository.FournisseurRepository;
import com.example.mapharmacie.repository.MedicamentRepository;
import com.example.mapharmacie.repository.LigneCommandeRepository;
import com.example.mapharmacie.repository.CaisseRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import com.example.mapharmacie.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.text.SimpleDateFormat;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.security.Principal;

@RestController
@RequestMapping("/commandes")
public class CommandeController {

    @Autowired
    private CommandeRepository commandeRepository;
    @Autowired
    private FournisseurRepository fournisseurRepository;
    @Autowired
    private MedicamentRepository medicamentRepository;
    @Autowired
    private LigneCommandeRepository ligneCommandeRepository;
    @Autowired
    private CaisseRepository caisseRepository;
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    @Autowired
    private TransactionRepository transactionRepository;

    @GetMapping
    public List<Commande> getAll(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            List<Commande> commandes = commandeRepository.findByTenant(currentUser.getTenant());
            
            // Load lignes for each commande and set them as transient data
            for (Commande commande : commandes) {
                List<LigneCommande> lignes = ligneCommandeRepository.findByCommande(commande);
                commande.setLignes(lignes);
            }
            
            return commandes;
        }
        return List.of();
    }

    @GetMapping("/received")
    public List<Commande> getReceivedCommandes(Principal principal) {
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        if (currentUser != null && currentUser.getTenant() != null) {
            List<Commande> tenantCommandes = commandeRepository.findByTenant(currentUser.getTenant());
            return tenantCommandes.stream()
                .filter(commande -> commande.getStatut() == StatutCommande.reçue || commande.getStatut() == StatutCommande.partielle)
                .collect(java.util.stream.Collectors.toList());
        }
        return List.of();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> commandeData, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Extract fournisseurId from the request
            Integer fournisseurId = (Integer) commandeData.get("fournisseurId");
            if (fournisseurId == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Fournisseur ID requis");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Find the fournisseur
            Fournisseur fournisseur = fournisseurRepository.findById(fournisseurId).orElse(null);
            if (fournisseur == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Fournisseur non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if fournisseur belongs to current user's tenant
            if (!fournisseur.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à ce fournisseur");
                return ResponseEntity.status(403).body(error);
            }
            
            // Create new commande
            Commande commande = new Commande();
            commande.setFournisseur(fournisseur);
            commande.setTenant(currentUser.getTenant());
            commande.setDate_commande(new java.sql.Date(System.currentTimeMillis()));
            commande.setStatut(StatutCommande.en_attente);
            
            // Calculate total from lignes if provided
            double total = 0;
            if (commandeData.get("lignes") != null) {
                List<Map<String, Object>> lignesData = (List<Map<String, Object>>) commandeData.get("lignes");
                for (Map<String, Object> ligneData : lignesData) {
                    Double prixAchat = (Double) ligneData.get("prix_achat");
                    Integer quantite = (Integer) ligneData.get("quantite_commandee");
                    if (prixAchat != null && quantite != null) {
                        total += prixAchat * quantite;
                    }
                }
            }
            commande.setMontant_total(total);
            
            Commande savedCommande = commandeRepository.save(commande);
            
            // Create lignes if provided
            if (commandeData.get("lignes") != null) {
                List<Map<String, Object>> lignesData = (List<Map<String, Object>>) commandeData.get("lignes");
                for (Map<String, Object> ligneData : lignesData) {
                    Integer medicamentId = (Integer) ligneData.get("medicamentId");
                    Integer quantiteCommandee = (Integer) ligneData.get("quantite_commandee");
                    Integer quantiteRecue = (Integer) ligneData.get("quantite_recue");
                    Double prixAchat = (Double) ligneData.get("prix_achat");
                    
                    if (medicamentId != null && quantiteCommandee != null && prixAchat != null) {
                        Medicament medicament = medicamentRepository.findById(medicamentId).orElse(null);
                        if (medicament != null) {
                            LigneCommande ligne = new LigneCommande();
                            ligne.setCommande(savedCommande);
                            ligne.setMedicament(medicament);
                            ligne.setQuantite_commandee(quantiteCommandee);
                            ligne.setQuantite_recue(quantiteRecue != null ? quantiteRecue : 0);
                            ligne.setPrix_achat(prixAchat);
                            ligneCommandeRepository.save(ligne);
                        }
                    }
                }
            }
            
            return ResponseEntity.ok(savedCommande);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la création de la commande: " + e.getMessage());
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
            
            Commande commande = commandeRepository.findById(id).orElse(null);
            if (commande == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Commande non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if commande belongs to current user's tenant
            if (!commande.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette commande");
                return ResponseEntity.status(403).body(error);
            }
            
            List<LigneCommande> lignes = ligneCommandeRepository.findByCommande(commande);
            double totalCommandee = 0;
            double totalRecue = 0;
            int nombreLignes = lignes.size();
            for (LigneCommande ligne : lignes) {
                totalCommandee += ligne.getPrix_achat() * ligne.getQuantite_commandee();
                totalRecue += ligne.getPrix_achat() * ligne.getQuantite_recue();
            }
            Map<String, Object> response = new HashMap<>();
            response.put("commande", commande);
            response.put("lignes", lignes);
            response.put("totalCommandee", totalCommandee);
            response.put("totalRecue", totalRecue);
            response.put("nombreLignes", nombreLignes);
            // Format date avec heure
            java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
            response.put("date_commande_str", commande.getDate_commande() != null ? sdf.format(commande.getDate_commande()) : null);
            response.put("date_reception_str", commande.getDate_reception() != null ? sdf.format(commande.getDate_reception()) : null);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la récupération de la commande: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

//    @PutMapping("/{id}")
//    public Commande update(@PathVariable int id, @RequestBody Commande c) {
//        c.setId_commande(id);
//        return commandeRepository.save(c);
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
            
            Commande commande = commandeRepository.findById(id).orElse(null);
            if (commande == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Commande non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if commande belongs to current user's tenant
            if (!commande.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette commande");
                return ResponseEntity.status(403).body(error);
            }
            
            commandeRepository.deleteById(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la suppression de la commande: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @PutMapping("/{id}/statut")
    public ResponseEntity<?> updateStatut(@PathVariable int id, @RequestBody Map<String, String> request, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Commande commande = commandeRepository.findById(id).orElse(null);
            if (commande == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Commande non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if commande belongs to current user's tenant
            if (!commande.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette commande");
                return ResponseEntity.status(403).body(error);
            }

            String newStatut = request.get("statut");
            if (newStatut == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Statut requis");
                return ResponseEntity.badRequest().body(error);
            }

            try {
                StatutCommande statut = StatutCommande.valueOf(newStatut);
                commande.setStatut(statut);
                
                // Handle both "reçue" and "partielle" statuses
                if (statut == StatutCommande.reçue || statut == StatutCommande.partielle) {
                    commande.setDate_reception(new java.util.Date());
                    List<LigneCommande> lignes = ligneCommandeRepository.findByCommande(commande);
                    
                    // For "reçue" status, set quantite_recue to quantite_commandee if not already set
                    if (statut == StatutCommande.reçue) {
                        for (LigneCommande ligne : lignes) {
                            if (ligne.getQuantite_recue() == 0) {
                                ligne.setQuantite_recue(ligne.getQuantite_commandee());
                                ligneCommandeRepository.save(ligne);
                            }
                        }
                    }
                    
                    // --- Recalculate montant_total based on actual received quantities ---
                    double totalRecue = 0;
                    for (LigneCommande ligne : lignes) {
                        totalRecue += ligne.getPrix_achat() * ligne.getQuantite_recue();
                    }
                    
                    // Update the commande's montant_total to reflect actual received amount
                    commande.setMontant_total(totalRecue);
                    commandeRepository.save(commande);
                    
                    // --- Update caisse (subtract total received) ---
                    // Only update caisse if there are actually received quantities
                    if (totalRecue > 0) {
                        List<Caisse> allCaisses = caisseRepository.findByTenant(currentUser.getTenant());
                        Caisse caisse;
                        if (allCaisses.isEmpty()) {
                            caisse = new Caisse(0.0, new java.util.Date(), "Initialisation");
                            caisse.setTenant(currentUser.getTenant());
                        } else {
                            caisse = allCaisses.get(allCaisses.size() - 1);
                        }
                        double newSolde = caisse.getSolde() - totalRecue;
                        String description = statut == StatutCommande.partielle ? 
                            "Achat Partiel Commande ID: " + commande.getId_commande() :
                            "Achat Commande ID: " + commande.getId_commande();
                        Caisse newCaisse = new Caisse(newSolde, new java.util.Date(), description);
                        newCaisse.setTenant(currentUser.getTenant());
                        caisseRepository.save(newCaisse);
                    }
                    // --- End update caisse ---

                    // --- Update stock and create transactions (increase for received quantities) ---
                    for (LigneCommande ligne : lignes) {
                        if (ligne.getQuantite_recue() > 0) {
                            Medicament med = ligne.getMedicament();
                            med.setQuantiteStock(med.getQuantiteStock() + ligne.getQuantite_recue());
                            medicamentRepository.save(med);
                            
                            // Create Transaction record for this reception
                            System.out.println("Creating transaction for ligne: " + ligne.getMedicament().getSpecialite() + 
                                             " - Quantite: " + ligne.getQuantite_recue());
                            
                            Transaction transaction = new Transaction();
                            transaction.setCommande(commande);
                            transaction.setProduit(med);
                            transaction.setQuantite_recue(ligne.getQuantite_recue());
                            transaction.setDate_reception(new java.util.Date());
                            transaction.setFournisseur(commande.getFournisseur());
                            transaction.setTenant(currentUser.getTenant());
                            transaction.setUser(currentUser);
                            transaction.setNote("Réception automatique - Commande #" + commande.getId_commande());
                            
                            Transaction savedTransaction = transactionRepository.save(transaction);
                            System.out.println("Transaction created with ID: " + savedTransaction.getId_transaction());
                        }
                    }
                    // --- End update stock and create transactions ---
                }
                Commande savedCommande = commandeRepository.save(commande);
                return ResponseEntity.ok(savedCommande);
            } catch (IllegalArgumentException e) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Statut invalide: " + newStatut);
                return ResponseEntity.badRequest().body(error);
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la mise à jour du statut: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @PutMapping("/{id}/ligne/{medicamentId}")
    public ResponseEntity<?> updateLigneCommande(@PathVariable int id, @PathVariable int medicamentId, 
                                               @RequestBody Map<String, Integer> request, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Commande commande = commandeRepository.findById(id).orElse(null);
            if (commande == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Commande non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if commande belongs to current user's tenant
            if (!commande.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette commande");
                return ResponseEntity.status(403).body(error);
            }

            Integer quantiteRecue = request.get("quantite_recue");
            if (quantiteRecue == null || quantiteRecue < 0) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Quantité reçue invalide");
                return ResponseEntity.badRequest().body(error);
            }

            // Trouver la ligne de commande
            LigneCommandeId ligneId = new LigneCommandeId();
            ligneId.setCommande(commande.getId_commande());
            
            Medicament medicament = medicamentRepository.findById(medicamentId).orElse(null);
            if (medicament == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Médicament non trouvé avec l'ID: " + medicamentId);
                return ResponseEntity.badRequest().body(error);
            }
            ligneId.setMedicament(medicament.getId());

            LigneCommande ligne = ligneCommandeRepository.findById(ligneId).orElse(null);
            if (ligne == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Ligne de commande non trouvée");
                return ResponseEntity.badRequest().body(error);
            }

            // Store the old quantity for stock calculation
            int oldQuantiteRecue = ligne.getQuantite_recue();
            
            ligne.setQuantite_recue(quantiteRecue);
            ligneCommandeRepository.save(ligne);

            // Update stock based on the difference
            if (quantiteRecue != oldQuantiteRecue) {
                Medicament med = ligne.getMedicament();
                int stockDifference = quantiteRecue - oldQuantiteRecue;
                med.setQuantiteStock(med.getQuantiteStock() + stockDifference);
                medicamentRepository.save(med);
                
                // Update caisse if there's a difference in received quantities
                if (stockDifference != 0) {
                    double costDifference = ligne.getPrix_achat() * stockDifference;
                    List<Caisse> allCaisses = caisseRepository.findByTenant(currentUser.getTenant());
                    Caisse caisse;
                    if (allCaisses.isEmpty()) {
                        caisse = new Caisse(0.0, new java.util.Date(), "Initialisation");
                        caisse.setTenant(currentUser.getTenant());
                    } else {
                        caisse = allCaisses.get(allCaisses.size() - 1);
                    }
                    double newSolde = caisse.getSolde() - costDifference;
                    String description = stockDifference > 0 ? 
                        "Réception Partielle Commande ID: " + commande.getId_commande() :
                        "Ajustement Commande ID: " + commande.getId_commande();
                    Caisse newCaisse = new Caisse(newSolde, new java.util.Date(), description);
                    newCaisse.setTenant(currentUser.getTenant());
                    caisseRepository.save(newCaisse);
                    
                    // Create Transaction record if quantity increased
                    if (stockDifference > 0) {
                        System.out.println("Creating transaction for adjustment: " + med.getSpecialite() + 
                                         " - Stock difference: " + stockDifference);
                        
                        Transaction transaction = new Transaction();
                        transaction.setCommande(commande);
                        transaction.setProduit(med);
                        transaction.setQuantite_recue(stockDifference);
                        transaction.setDate_reception(new java.util.Date());
                        transaction.setFournisseur(commande.getFournisseur());
                        transaction.setTenant(currentUser.getTenant());
                        transaction.setUser(currentUser);
                        transaction.setNote("Ajustement réception - Commande #" + commande.getId_commande() + 
                                        " - " + med.getSpecialite() + " (+" + stockDifference + " unités)");
                        
                        Transaction savedTransaction = transactionRepository.save(transaction);
                        System.out.println("Adjustment transaction created with ID: " + savedTransaction.getId_transaction());
                    }
                }
            }

            // Mettre à jour le statut de la commande automatiquement
            updateCommandeStatut(commande);

            return ResponseEntity.ok(ligne);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la mise à jour de la ligne: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @PutMapping("/{id}/apply-partial")
    public ResponseEntity<?> applyPartialReceipt(@PathVariable int id, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Commande commande = commandeRepository.findById(id).orElse(null);
            if (commande == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Commande non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if commande belongs to current user's tenant
            if (!commande.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette commande");
                return ResponseEntity.status(403).body(error);
            }

            List<LigneCommande> lignes = ligneCommandeRepository.findByCommande(commande);
            boolean hasChanges = false;

            for (LigneCommande ligne : lignes) {
                if (ligne.getQuantite_recue() > 0 && ligne.getQuantite_recue() < ligne.getQuantite_commandee()) {
                    // Update quantite_commandee to reflect remaining quantity
                    int remainingQuantity = ligne.getQuantite_commandee() - ligne.getQuantite_recue();
                    ligne.setQuantite_commandee(remainingQuantity);
                    ligne.setQuantite_recue(0); // Reset received quantity
                    ligneCommandeRepository.save(ligne);
                    hasChanges = true;
                }
            }

            if (hasChanges) {
                // Recalculate montant_total
                double newTotal = 0.0;
                for (LigneCommande ligne : lignes) {
                    newTotal += ligne.getPrix_achat() * ligne.getQuantite_commandee();
                }
                commande.setMontant_total(newTotal);
                commandeRepository.save(commande);
                
                // Set status to "partielle" since this was a partial receipt
                commande.setStatut(StatutCommande.partielle);
                commandeRepository.save(commande);
                
                Map<String, String> response = new HashMap<>();
                response.put("message", "Réception partielle appliquée avec succès. Les quantités restantes ont été mises à jour.");
                return ResponseEntity.ok(response);
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Aucune réception partielle à appliquer");
                return ResponseEntity.badRequest().body(error);
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de l'application de la réception partielle: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    private void updateCommandeStatut(Commande commande) {
        List<LigneCommande> lignes = ligneCommandeRepository.findByCommande(commande);
        
        if (lignes.isEmpty()) {
            commande.setStatut(StatutCommande.annulée);
        } else {
            int totalCommandee = 0;
            int totalRecue = 0;
            double totalMontantRecu = 0;
            
            for (LigneCommande ligne : lignes) {
                totalCommandee += ligne.getQuantite_commandee();
                totalRecue += ligne.getQuantite_recue();
                totalMontantRecu += ligne.getPrix_achat() * ligne.getQuantite_recue();
            }
            
            if (totalRecue == 0) {
                commande.setStatut(StatutCommande.en_attente);
            } else if (totalRecue >= totalCommandee) {
                commande.setStatut(StatutCommande.reçue);
                if (commande.getDate_reception() == null) {
                    commande.setDate_reception(new java.util.Date());
                }
            } else {
                commande.setStatut(StatutCommande.partielle);
            }
            
            // Update montant_total to reflect actual received amount
            commande.setMontant_total(totalMontantRecu);
        }
        
        commandeRepository.save(commande);
    }
}
