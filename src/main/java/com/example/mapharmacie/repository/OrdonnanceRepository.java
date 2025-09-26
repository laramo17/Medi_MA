package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.Ordonnance;
import com.example.mapharmacie.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrdonnanceRepository extends JpaRepository<Ordonnance, Integer> {
    List<Ordonnance> findByTenant(Tenant tenant);
}
