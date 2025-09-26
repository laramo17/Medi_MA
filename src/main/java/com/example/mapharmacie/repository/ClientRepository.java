package com.example.mapharmacie.repository;
import com.example.mapharmacie.model.Client;
import com.example.mapharmacie.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClientRepository extends JpaRepository<Client, Integer> {
    List<Client> findByTenant(Tenant tenant);
}

