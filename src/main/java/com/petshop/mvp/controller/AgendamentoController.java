package com.petshop.mvp.controller;

import com.petshop.mvp.dto.PageResponse;
import com.petshop.mvp.dto.agendamento.AgendamentoRequest;
import com.petshop.mvp.dto.agendamento.AgendamentoResponse;
import com.petshop.mvp.dto.agendamento.AgendamentoStatusRequest;
import com.petshop.mvp.service.AgendamentoService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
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

    @GetMapping("/dia")
    public List<AgendamentoResponse> listarPorDia(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data
    ) {
        return agendamentoService.listarPorDia(data).stream().map(AgendamentoResponse::from).toList();
    }

    @GetMapping("/mes")
    public List<AgendamentoResponse> listarPorMes(
        @RequestParam int ano,
        @RequestParam int mes
    ) {
        return agendamentoService.listarPorMes(ano, mes).stream().map(AgendamentoResponse::from).toList();
    }

    @PutMapping("/{id}")
    public AgendamentoResponse atualizar(@PathVariable String id, @RequestBody @Valid AgendamentoRequest request) {
        return AgendamentoResponse.from(agendamentoService.atualizar(id, request));
    }

    @PatchMapping("/{id}/status")
    public AgendamentoResponse atualizarStatus(
        @PathVariable String id,
        @RequestBody @Valid AgendamentoStatusRequest request
    ) {
        return AgendamentoResponse.from(agendamentoService.atualizarStatus(id, request.getStatus()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable String id) {
        agendamentoService.excluir(id);
    }
}
