package com.petshop.mvp.controller;

import com.petshop.mvp.dto.relatorio.DashboardRelatorioResponse;
import com.petshop.mvp.service.RelatorioService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/relatorios")
public class RelatorioController {

    private final RelatorioService relatorioService;

    public RelatorioController(RelatorioService relatorioService) {
        this.relatorioService = relatorioService;
    }

    @GetMapping("/dashboard")
    public DashboardRelatorioResponse dashboard() {
        return relatorioService.dashboard();
    }

    @GetMapping(value = "/export.csv", produces = "text/csv")
    public ResponseEntity<String> exportarCsv() {
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=relatorio-petshop.csv")
            .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
            .body(relatorioService.exportarCsv());
    }

    @GetMapping(value = "/export.pdf", produces = "application/pdf")
    public ResponseEntity<byte[]> exportarPdf() {
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=relatorio-petshop.pdf")
            .contentType(MediaType.APPLICATION_PDF)
            .body(relatorioService.exportarPdf());
    }
}
