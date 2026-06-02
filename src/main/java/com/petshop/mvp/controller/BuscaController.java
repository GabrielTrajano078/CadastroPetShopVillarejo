package com.petshop.mvp.controller;

import com.petshop.mvp.dto.busca.BuscaGlobalResponse;
import com.petshop.mvp.service.BuscaService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/busca")
public class BuscaController {

    private final BuscaService buscaService;

    public BuscaController(BuscaService buscaService) {
        this.buscaService = buscaService;
    }

    @GetMapping
    public BuscaGlobalResponse buscar(@RequestParam String q) {
        return buscaService.buscar(q);
    }
}
