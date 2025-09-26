package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.Transaction;
import com.example.mapharmacie.model.Tenant;
import com.example.mapharmacie.model.Commande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Date;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Integer> {
    
    // Find all transactions for a specific tenant
    List<Transaction> findByTenant(Tenant tenant);
    
    // Find transactions by tenant and date range
    @Query("SELECT t FROM Transaction t WHERE t.tenant = :tenant AND t.date_reception BETWEEN :startDate AND :endDate")
    List<Transaction> findByTenantAndDateRange(@Param("tenant") Tenant tenant, 
                                             @Param("startDate") Date startDate, 
                                             @Param("endDate") Date endDate);
    
    // Find transactions by commande
    List<Transaction> findByCommande(Commande commande);
    
    // Find transactions by fournisseur
    List<Transaction> findByFournisseurAndTenant(com.example.mapharmacie.model.Fournisseur fournisseur, Tenant tenant);
    
    // Find transactions by produit (medicament)
    List<Transaction> findByProduitAndTenant(com.example.mapharmacie.model.Medicament produit, Tenant tenant);
    
    // Find transactions by user
    List<Transaction> findByUserAndTenant(com.example.mapharmacie.model.Utilisateur user, Tenant tenant);
    
    // Find transactions with non-zero quantities
    @Query("SELECT t FROM Transaction t WHERE t.tenant = :tenant AND t.quantite_recue > 0")
    List<Transaction> findValidTransactionsByTenant(@Param("tenant") Tenant tenant);
    
    // Count transactions by tenant
    long countByTenant(Tenant tenant);
    
    // Sum quantities received by tenant
    @Query("SELECT SUM(t.quantite_recue) FROM Transaction t WHERE t.tenant = :tenant")
    Integer sumQuantiteRecueByTenant(@Param("tenant") Tenant tenant);
} 