package com.petshop.mvp.controller;

import com.petshop.mvp.dto.PageResponse;
import com.petshop.mvp.dto.servico.ServicoRequest;
import com.petshop.mvp.dto.servico.ServicoResponse;
import com.petshop.mvp.service.ServicoService;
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
@RequestMapping("/api/servicos")
public class ServicoController {

    private final ServicoService servicoService;

    public ServicoController(ServicoService servicoService) {
        this.servicoService = servicoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServicoResponse criar(@RequestBody @Valid ServicoRequest request) {
        return ServicoResponse.from(servicoService.criar(request));
    }

    @GetMapping
    public PageResponse<ServicoResponse> listar(
        @RequestParam(required = false) String busca,
        @PageableDefault(size = 10, sort = "nome") Pageable pageable
    ) {
        return PageResponse.from(servicoService.listar(pageable, busca).map(ServicoResponse::from));
    }

    @PutMapping("/{id}")
    public ServicoResponse atualizar(@PathVariable String id, @RequestBody @Valid ServicoRequest request) {
        return ServicoResponse.from(servicoService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void excluir(@PathVariable String id) {
        servicoService.excluir(id);
    }
}
