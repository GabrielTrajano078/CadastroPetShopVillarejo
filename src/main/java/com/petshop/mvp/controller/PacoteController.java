package com.petshop.mvp.controller;

import com.petshop.mvp.dto.PageResponse;
import com.petshop.mvp.dto.pacote.PacoteRequest;
import com.petshop.mvp.dto.pacote.PacoteResponse;
import com.petshop.mvp.service.PacoteService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pacotes")
public class PacoteController {

    private final PacoteService pacoteService;

    public PacoteController(PacoteService pacoteService) {
        this.pacoteService = pacoteService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PacoteResponse criar(@RequestBody @Valid PacoteRequest request) {
        return PacoteResponse.from(pacoteService.criar(request));
    }

    @GetMapping
    public PageResponse<PacoteResponse> listar(
        @RequestParam(required = false) String busca,
        @PageableDefault(size = 10, sort = "nome") Pageable pageable
    ) {
        return PageResponse.from(pacoteService.listar(pageable, busca).map(PacoteResponse::from));
    }

    @PutMapping("/{id}")
    public PacoteResponse atualizar(@PathVariable String id, @RequestBody @Valid PacoteRequest request) {
        return PacoteResponse.from(pacoteService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void excluir(@PathVariable String id) {
        pacoteService.excluir(id);
    }
}
