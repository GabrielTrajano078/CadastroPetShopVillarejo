package com.petshop.mvp.controller;

import com.petshop.mvp.dto.PageResponse;
import com.petshop.mvp.dto.atendimento.AtendimentoRequest;
import com.petshop.mvp.dto.atendimento.AtendimentoResponse;
import com.petshop.mvp.service.AtendimentoService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AtendimentoController {

    private final AtendimentoService atendimentoService;

    public AtendimentoController(AtendimentoService atendimentoService) {
        this.atendimentoService = atendimentoService;
    }

    @PostMapping("/atendimentos")
    @ResponseStatus(HttpStatus.CREATED)
    public AtendimentoResponse registrar(@RequestBody @Valid AtendimentoRequest request) {
        return AtendimentoResponse.from(atendimentoService.registrar(request));
    }

    @GetMapping("/pets/{petId}/historico")
    public PageResponse<AtendimentoResponse> consultarHistorico(
        @PathVariable String petId,
        @PageableDefault(size = 20, sort = "realizadoEm,desc") Pageable pageable
    ) {
        return PageResponse.from(
            atendimentoService.consultarHistoricoPet(petId, pageable).map(AtendimentoResponse::from)
        );
    }
}
