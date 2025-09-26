package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.LigneVente;
import com.example.mapharmacie.model.LigneVenteId;
import com.example.mapharmacie.model.Vente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LigneVenteRepository extends JpaRepository<LigneVente, LigneVenteId> {
    List<LigneVente> findByVente(Vente vente);
}
