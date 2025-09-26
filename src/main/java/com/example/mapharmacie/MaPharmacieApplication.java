package com.example.mapharmacie;

import com.example.mapharmacie.repository.ClientRepository;
import com.example.mapharmacie.model.Client;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MaPharmacieApplication {

    public static void main(String[] args) {
        SpringApplication.run(MaPharmacieApplication.class, args);
    }

    // Temporarily disabled to avoid client conflict
    /*
    @Bean
    public CommandLineRunner ensureAnonymousClient(ClientRepository clientRepository) {
        return args -> {
            try {
                // Check if anonymous client exists
                if (!clientRepository.existsById(1)) {
                    Client anonyme = new Client();
                    anonyme.setId_client(1);
                    anonyme.setNom("Anonyme");
                    anonyme.setPrenom("");
                    anonyme.setEmail("anonyme@pharmacie.com");
                    anonyme.setTelephone("");
                    anonyme.setAdresse("");
                    anonyme.setDate_naissance(null);
                    clientRepository.save(anonyme);
                    System.out.println("✅ Client anonyme créé avec succès");
                } else {
                    System.out.println("✅ Client anonyme existe déjà");
                }
            } catch (Exception e) {
                System.out.println("⚠️ Erreur lors de la création du client anonyme: " + e.getMessage());
                // Continue application startup even if this fails
            }
        };
    }
    */
}
