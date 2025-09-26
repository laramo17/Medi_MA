package com.example.mapharmacie.repository;

import com.example.mapharmacie.model.OrdonnanceLigne;
import com.example.mapharmacie.model.OrdonnanceLigneId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrdonnanceLigneRepository extends JpaRepository<OrdonnanceLigne, OrdonnanceLigneId> {
}
