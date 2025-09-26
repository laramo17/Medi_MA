package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.DossierRemboursement;
import com.example.mapharmacie.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DossierRemboursementRepository extends JpaRepository<DossierRemboursement, Integer> {
    List<DossierRemboursement> findByTenant(Tenant tenant);
}
