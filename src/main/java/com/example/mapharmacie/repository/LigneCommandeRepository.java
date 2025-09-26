package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.LigneCommande;
import com.example.mapharmacie.model.LigneCommandeId;
import com.example.mapharmacie.model.Commande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LigneCommandeRepository extends JpaRepository<LigneCommande, LigneCommandeId> {
    @Query("SELECT l FROM LigneCommande l WHERE l.commande.id_commande = :commandeId")
    List<LigneCommande> findByCommandeId(@Param("commandeId") int commandeId);
    
    @Query("SELECT l FROM LigneCommande l WHERE l.commande = :commande")
    List<LigneCommande> findByCommande(@Param("commande") Commande commande);
}
