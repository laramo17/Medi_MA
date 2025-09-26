package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.Caisse;
import com.example.mapharmacie.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CaisseRepository extends JpaRepository<Caisse, Integer> {
    List<Caisse> findByTenant(Tenant tenant);
    List<Caisse> findByTenantOrderByDerniereMiseAJourDesc(Tenant tenant);
} 