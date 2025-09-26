package com.example.mapharmacie.controller;

import com.example.mapharmacie.model.LigneVente;
import com.example.mapharmacie.model.LigneVenteId;
import com.example.mapharmacie.repository.LigneVenteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ligneventes")
public class LigneVenteController {

    @Autowired
    private LigneVenteRepository ligneVenteRepository;

    @GetMapping
    public List<LigneVente> getAll() {
        return ligneVenteRepository.findAll();
    }

//    @GetMapping("/{idVente}/{idMedicament}")
//    public LigneVente getById(@PathVariable int idVente, @PathVariable int idMedicament) {
//        LigneVenteId id = new LigneVenteId(idVente, idMedicament);
//        return ligneVenteRepository.findById(id).orElse(null);
//    }

    @PostMapping
    public LigneVente create(@RequestBody LigneVente l) {
        return ligneVenteRepository.save(l);
    }

//    @DeleteMapping("/{idVente}/{idMedicament}")
//    public void delete(@PathVariable int idVente, @PathVariable int idMedicament) {
//        LigneVenteId id = new LigneVenteId(idVente, idMedicament);
//        ligneVenteRepository.deleteById(id);
//    }
}
