package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.*;
import com.example.mapharmacie.repository.TransactionRepository;
import com.example.mapharmacie.repository.CommandeRepository;
import com.example.mapharmacie.repository.MedicamentRepository;
import com.example.mapharmacie.repository.FournisseurRepository;
import com.example.mapharmacie.repository.UtilisateurRepository;
import com.example.mapharmacie.repository.CaisseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/transactions")
public class TransactionController {

    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private CommandeRepository commandeRepository;
    
    @Autowired
    private MedicamentRepository medicamentRepository;
    
    @Autowired
    private FournisseurRepository fournisseurRepository;
    
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    
    @Autowired
    private CaisseRepository caisseRepository;

    @GetMapping
    public List<Transaction> getAll(Principal principal) {
        System.out.println("=== TRANSACTION CONTROLLER DEBUG ===");
        System.out.println("Principal: " + principal);
        System.out.println("Principal name: " + (principal != null ? principal.getName() : "null"));
        
        if (principal == null) {
            System.out.println("Principal is null - returning empty list");
            return List.of();
        }
        
        Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
        System.out.println("Current user: " + currentUser);
        System.out.println("Current user tenant: " + (currentUser != null ? currentUser.getTenant() : "null"));
        
        if (currentUser != null && currentUser.getTenant() != null) {
            List<Transaction> transactions = transactionRepository.findByTenant(currentUser.getTenant());
            System.out.println("=== TRANSACTION API DEBUG ===");
            System.out.println("Found " + transactions.size() + " transactions for tenant: " + currentUser.getTenant().getId());
            System.out.println("Current user: " + currentUser.getEmail());
            System.out.println("Current tenant: " + currentUser.getTenant().getId());
            
            for (Transaction t : transactions) {
                System.out.println("Transaction ID: " + t.getId_transaction() + 
                                " - Produit: " + (t.getProduit() != null ? t.getProduit().getSpecialite() : "null") +
                                " - Quantite: " + t.getQuantite_recue() +
                                " - Commande: " + (t.getCommande() != null ? t.getCommande().getId_commande() : "null") +
                                " - Fournisseur: " + (t.getFournisseur() != null ? t.getFournisseur().getNom() : "null"));
            }
            System.out.println("=== END TRANSACTION API DEBUG ===");
            return transactions;
        }
        return List.of();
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
            
            Transaction transaction = transactionRepository.findById(id).orElse(null);
            if (transaction == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Transaction non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if transaction belongs to current user's tenant
            if (!transaction.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette transaction");
                return ResponseEntity.status(403).body(error);
            }
            
            return ResponseEntity.ok(transaction);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la récupération de la transaction: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> transactionData, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Extract required fields
            Integer commandeId = (Integer) transactionData.get("commande_id");
            Integer produitId = (Integer) transactionData.get("produit_id");
            Integer quantiteRecue = (Integer) transactionData.get("quantite_recue");
            Integer fournisseurId = (Integer) transactionData.get("fournisseur_id");
            
            if (commandeId == null || produitId == null || quantiteRecue == null || fournisseurId == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Tous les champs obligatoires doivent être fournis");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Find related entities
            Commande commande = commandeRepository.findById(commandeId).orElse(null);
            Medicament produit = medicamentRepository.findById(produitId).orElse(null);
            Fournisseur fournisseur = fournisseurRepository.findById(fournisseurId).orElse(null);
            
            if (commande == null || produit == null || fournisseur == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Commande, produit ou fournisseur non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if entities belong to current user's tenant
            if (!commande.getTenant().getId().equals(currentUser.getTenant().getId()) ||
                !produit.getTenant().getId().equals(currentUser.getTenant().getId()) ||
                !fournisseur.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à ces entités");
                return ResponseEntity.status(403).body(error);
            }
            
            // Create transaction
            Transaction transaction = new Transaction();
            transaction.setCommande(commande);
            transaction.setProduit(produit);
            transaction.setQuantite_recue(quantiteRecue);
            transaction.setDate_reception(new Date());
            transaction.setFournisseur(fournisseur);
            transaction.setTenant(currentUser.getTenant());
            transaction.setUser(currentUser);
            
            // Optional fields
            if (transactionData.get("note") != null) {
                transaction.setNote((String) transactionData.get("note"));
            }
            if (transactionData.get("justificatif_fichier") != null) {
                transaction.setJustificatif_fichier((String) transactionData.get("justificatif_fichier"));
            }
            
            Transaction savedTransaction = transactionRepository.save(transaction);
            
            // Update stock if quantity received > 0
            if (quantiteRecue > 0) {
                produit.setQuantiteStock(produit.getQuantiteStock() + quantiteRecue);
                medicamentRepository.save(produit);
                
                // Update caisse (subtract cost)
                double cost = quantiteRecue * produit.getPpv(); // Using PPV as cost
                List<Caisse> allCaisses = caisseRepository.findByTenant(currentUser.getTenant());
                Caisse caisse;
                if (allCaisses.isEmpty()) {
                    caisse = new Caisse(0.0, new Date(), "Initialisation");
                    caisse.setTenant(currentUser.getTenant());
                } else {
                    caisse = allCaisses.get(allCaisses.size() - 1);
                }
                double newSolde = caisse.getSolde() - cost;
                String description = "Transaction ID: " + savedTransaction.getId_transaction() + 
                                  " - Réception " + produit.getSpecialite();
                Caisse newCaisse = new Caisse(newSolde, new Date(), description);
                newCaisse.setTenant(currentUser.getTenant());
                caisseRepository.save(newCaisse);
            }
            
            return ResponseEntity.ok(savedTransaction);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la création de la transaction: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable int id, @RequestBody Map<String, Object> transactionData, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Transaction transaction = transactionRepository.findById(id).orElse(null);
            if (transaction == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Transaction non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if transaction belongs to current user's tenant
            if (!transaction.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette transaction");
                return ResponseEntity.status(403).body(error);
            }
            
            // Store old quantity for stock adjustment
            int oldQuantiteRecue = transaction.getQuantite_recue();
            
            // Update fields
            if (transactionData.get("quantite_recue") != null) {
                transaction.setQuantite_recue((Integer) transactionData.get("quantite_recue"));
            }
            if (transactionData.get("note") != null) {
                transaction.setNote((String) transactionData.get("note"));
            }
            if (transactionData.get("justificatif_fichier") != null) {
                transaction.setJustificatif_fichier((String) transactionData.get("justificatif_fichier"));
            }
            
            Transaction savedTransaction = transactionRepository.save(transaction);
            
            // Update stock based on quantity difference
            int newQuantiteRecue = transaction.getQuantite_recue();
            if (newQuantiteRecue != oldQuantiteRecue) {
                Medicament produit = transaction.getProduit();
                int stockDifference = newQuantiteRecue - oldQuantiteRecue;
                produit.setQuantiteStock(produit.getQuantiteStock() + stockDifference);
                medicamentRepository.save(produit);
                
                // Update caisse if there's a difference
                if (stockDifference != 0) {
                    double costDifference = stockDifference * produit.getPpv();
                    List<Caisse> allCaisses = caisseRepository.findByTenant(currentUser.getTenant());
                    Caisse caisse = allCaisses.get(allCaisses.size() - 1);
                    double newSolde = caisse.getSolde() - costDifference;
                    String description = "Ajustement Transaction ID: " + savedTransaction.getId_transaction();
                    Caisse newCaisse = new Caisse(newSolde, new Date(), description);
                    newCaisse.setTenant(currentUser.getTenant());
                    caisseRepository.save(newCaisse);
                }
            }
            
            return ResponseEntity.ok(savedTransaction);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la mise à jour de la transaction: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable int id, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Transaction transaction = transactionRepository.findById(id).orElse(null);
            if (transaction == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Transaction non trouvée avec l'ID: " + id);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if transaction belongs to current user's tenant
            if (!transaction.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette transaction");
                return ResponseEntity.status(403).body(error);
            }
            
            // Reverse stock adjustment
            if (transaction.getQuantite_recue() > 0) {
                Medicament produit = transaction.getProduit();
                produit.setQuantiteStock(produit.getQuantiteStock() - transaction.getQuantite_recue());
                medicamentRepository.save(produit);
                
                // Reverse caisse adjustment
                double cost = transaction.getQuantite_recue() * produit.getPpv();
                List<Caisse> allCaisses = caisseRepository.findByTenant(currentUser.getTenant());
                Caisse caisse = allCaisses.get(allCaisses.size() - 1);
                double newSolde = caisse.getSolde() + cost;
                String description = "Suppression Transaction ID: " + transaction.getId_transaction();
                Caisse newCaisse = new Caisse(newSolde, new Date(), description);
                newCaisse.setTenant(currentUser.getTenant());
                caisseRepository.save(newCaisse);
            }
            
            transactionRepository.deleteById(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la suppression de la transaction: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @GetMapping("/commande/{commandeId}")
    public ResponseEntity<?> getByCommande(@PathVariable int commandeId, Principal principal) {
        try {
            Utilisateur currentUser = utilisateurRepository.findByEmail(principal.getName());
            if (currentUser == null || currentUser.getTenant() == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Utilisateur non authentifié ou tenant non trouvé");
                return ResponseEntity.badRequest().body(error);
            }
            
            Commande commande = commandeRepository.findById(commandeId).orElse(null);
            if (commande == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Commande non trouvée avec l'ID: " + commandeId);
                return ResponseEntity.badRequest().body(error);
            }
            
            // Check if commande belongs to current user's tenant
            if (!commande.getTenant().getId().equals(currentUser.getTenant().getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Accès non autorisé à cette commande");
                return ResponseEntity.status(403).body(error);
            }
            
            List<Transaction> transactions = transactionRepository.findByCommande(commande);
            return ResponseEntity.ok(transactions);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la récupération des transactions: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }
} 