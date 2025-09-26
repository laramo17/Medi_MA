package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.Commande;
import com.example.mapharmacie.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommandeRepository extends JpaRepository<Commande, Integer> {
    List<Commande> findByTenant(Tenant tenant);
}
