package com.petshop.mvp.controller;

import com.petshop.mvp.dto.PageResponse;
import com.petshop.mvp.dto.agendamento.AgendamentoRequest;
import com.petshop.mvp.dto.agendamento.AgendamentoResponse;
import com.petshop.mvp.dto.agendamento.AgendamentoStatusRequest;
import com.petshop.mvp.service.AgendamentoService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/agendamentos")
public class AgendamentoController {

    private final AgendamentoService agendamentoService;

    public AgendamentoController(AgendamentoService agendamentoService) {
        this.agendamentoService = agendamentoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AgendamentoResponse criar(@RequestBody @Valid AgendamentoRequest request) {
        return AgendamentoResponse.from(agendamentoService.criar(request));
    }

    @GetMapping
    public PageResponse<AgendamentoResponse> listar(
        @PageableDefault(size = 20, sort = "dataHora") Pageable pageable
    ) {
        return PageResponse.from(agendamentoService.listar(pageable).map(AgendamentoResponse::from));
    }

    @PatchMapping("/{id}/status")
    public AgendamentoResponse atualizarStatus(
        @PathVariable String id,
        @RequestBody @Valid AgendamentoStatusRequest request
    ) {
        return AgendamentoResponse.from(agendamentoService.atualizarStatus(id, request.getStatus()));
    }
}
