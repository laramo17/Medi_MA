package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.LigneCommande;
import com.example.mapharmacie.model.LigneCommandeId;
import com.example.mapharmacie.repository.LigneCommandeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/lignecommandes")
public class LigneCommandeController {

    @Autowired
    private LigneCommandeRepository ligneCommandeRepository;

    @GetMapping
    public List<LigneCommande> getAll() {
        return ligneCommandeRepository.findAll();
    }

//    @GetMapping("/{idCommande}/{idMedicament}")
//    public LigneCommande getById(@PathVariable int idCommande, @PathVariable int idMedicament) {
//        LigneCommandeId id = new LigneCommandeId(idCommande, idMedicament);
//        return ligneCommandeRepository.findById(id).orElse(null);
//    }

    @PostMapping
    public LigneCommande create(@RequestBody LigneCommande l) {
        return ligneCommandeRepository.save(l);
    }

//    @DeleteMapping("/{idCommande}/{idMedicament}")
//    public void delete(@PathVariable int idCommande, @PathVariable int idMedicament) {
//        LigneCommandeId id = new LigneCommandeId(idCommande, idMedicament);
//        ligneCommandeRepository.deleteById(id);
//    }
}
