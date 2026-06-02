package com.petshop.mvp.controller;

import com.petshop.mvp.service.NotificacaoService;
import java.util.Map;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notificacoes")
public class NotificacaoController {

    private final NotificacaoService notificacaoService;

    public NotificacaoController(NotificacaoService notificacaoService) {
        this.notificacaoService = notificacaoService;
    }

    @PostMapping("/lembrete/{agendamentoId}")
    public Map<String, String> enviarLembrete(@PathVariable String agendamentoId) {
        return notificacaoService.enviarLembrete(agendamentoId);
    }
}
