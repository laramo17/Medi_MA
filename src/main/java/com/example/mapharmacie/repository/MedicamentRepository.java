package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.Medicament;
import com.example.mapharmacie.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicamentRepository extends JpaRepository<Medicament, Integer> {
    List<Medicament> findByTenant(Tenant tenant);
    List<Medicament> findByTenantAndQuantiteStockBetween(Tenant tenant, int min, int max);
    List<Medicament> findByTenantAndQuantiteStock(Tenant tenant, int quantiteStock);
}

