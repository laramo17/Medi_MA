package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.Vente;
import com.example.mapharmacie.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VenteRepository extends JpaRepository<Vente, Integer> {
    List<Vente> findByTenant(Tenant tenant);
}
