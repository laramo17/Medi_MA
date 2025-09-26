package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.Utilisateur;
import com.example.mapharmacie.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Integer> {
    Utilisateur findByEmail(String email);
    List<Utilisateur> findByTenant(Tenant tenant);
}
