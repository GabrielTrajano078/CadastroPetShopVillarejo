package com.petshop.mvp.controller;

import com.petshop.mvp.dto.PageResponse;
import com.petshop.mvp.dto.atendimento.AtendimentoResponse;
import com.petshop.mvp.dto.pet.PetFichaResponse;
import com.petshop.mvp.dto.pet.PetRequest;
import com.petshop.mvp.dto.pet.PetResponse;
import com.petshop.mvp.service.AtendimentoService;
import com.petshop.mvp.service.PetService;
import org.springframework.data.domain.Sort;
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
@RequestMapping("/api/pets")
public class PetController {

    private final PetService petService;
    private final AtendimentoService atendimentoService;

    public PetController(PetService petService, AtendimentoService atendimentoService) {
        this.petService = petService;
        this.atendimentoService = atendimentoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PetResponse criar(@RequestBody @Valid PetRequest request) {
        return PetResponse.from(petService.criar(request));
    }

    @GetMapping
    public PageResponse<PetResponse> listar(
        @RequestParam(required = false) String busca,
        @PageableDefault(size = 10, sort = "nome") Pageable pageable
    ) {
        return PageResponse.from(petService.listar(pageable, busca).map(PetResponse::from));
    }

    @GetMapping("/{id}")
    public PetResponse buscar(@PathVariable String id) {
        return PetResponse.from(petService.buscarPorId(id));
    }

    @GetMapping("/{id}/ficha")
    public PetFichaResponse ficha(@PathVariable String id) {
        return petService.buscarFicha(id);
    }

    @GetMapping("/{petId}/historico")
    public PageResponse<AtendimentoResponse> historico(
        @PathVariable String petId,
        @PageableDefault(size = 20, sort = "realizadoEm", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return PageResponse.from(
            atendimentoService.consultarHistoricoPet(petId, pageable).map(AtendimentoResponse::from)
        );
    }

    @PutMapping("/{id}")
    public PetResponse atualizar(@PathVariable String id, @RequestBody @Valid PetRequest request) {
        return PetResponse.from(petService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void excluir(@PathVariable String id) {
        petService.excluir(id);
    }
}
