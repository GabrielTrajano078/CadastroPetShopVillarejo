package com.petshop.mvp.controller;

import com.petshop.mvp.dto.PageResponse;
import com.petshop.mvp.dto.cliente.ClienteRequest;
import com.petshop.mvp.dto.cliente.ClienteResponse;
import com.petshop.mvp.service.ClienteService;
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
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteService clienteService;

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClienteResponse criar(@RequestBody @Valid ClienteRequest request) {
        return ClienteResponse.from(clienteService.criar(request));
    }

    @GetMapping
    public PageResponse<ClienteResponse> listar(
        @RequestParam(required = false) String busca,
        @PageableDefault(size = 10, sort = "nome") Pageable pageable
    ) {
        return PageResponse.from(clienteService.listarComContagemPets(pageable, busca));
    }

    @PutMapping("/{id}")
    public ClienteResponse atualizar(@PathVariable String id, @RequestBody @Valid ClienteRequest request) {
        return ClienteResponse.from(clienteService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void excluir(@PathVariable String id) {
        clienteService.excluir(id);
    }
}
