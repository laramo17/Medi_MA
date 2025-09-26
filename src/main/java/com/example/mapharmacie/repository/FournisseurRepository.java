package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.Fournisseur;
import com.example.mapharmacie.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FournisseurRepository extends JpaRepository<Fournisseur, Integer> {
    List<Fournisseur> findByTenant(Tenant tenant);
}
