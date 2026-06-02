package com.petshop.mvp.service;

import com.petshop.mvp.exception.ResourceNotFoundException;
import com.petshop.mvp.model.Agendamento;
import com.petshop.mvp.model.Cliente;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.ClienteRepository;
import com.petshop.mvp.repository.PetRepository;
import com.petshop.mvp.repository.ServicoRepository;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class NotificacaoService {

    private static final Logger log = LoggerFactory.getLogger(NotificacaoService.class);
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final AgendamentoRepository agendamentoRepository;
    private final PetRepository petRepository;
    private final ClienteRepository clienteRepository;
    private final ServicoRepository servicoRepository;

    public NotificacaoService(
        AgendamentoRepository agendamentoRepository,
        PetRepository petRepository,
        ClienteRepository clienteRepository,
        ServicoRepository servicoRepository
    ) {
        this.agendamentoRepository = agendamentoRepository;
        this.petRepository = petRepository;
        this.clienteRepository = clienteRepository;
        this.servicoRepository = servicoRepository;
    }

    public Map<String, String> enviarLembrete(String agendamentoId) {
        Agendamento agendamento = agendamentoRepository.findById(agendamentoId)
            .orElseThrow(() -> new ResourceNotFoundException("Agendamento nao encontrado"));

        Pet pet = petRepository.findById(agendamento.getPetId())
            .orElseThrow(() -> new ResourceNotFoundException("Pet nao encontrado"));
        Cliente cliente = clienteRepository.findById(pet.getClienteId())
            .orElseThrow(() -> new ResourceNotFoundException("Cliente nao encontrado"));
        Servico servico = servicoRepository.findById(agendamento.getServicoId())
            .orElseThrow(() -> new ResourceNotFoundException("Servico nao encontrado"));

        String mensagem = String.format(
            "Ola %s! Lembrete: %s tem %s agendado para %s no Pet Shop Villarejo.",
            cliente.getNome(),
            pet.getNome(),
            servico.getNome(),
            agendamento.getDataHora().format(FMT)
        );

        log.info("[NOTIFICACAO] Canal=WHATSAPP_LINK destino={} msg={}", cliente.getTelefone(), mensagem);

        String telefone = cliente.getTelefone().replaceAll("\\D", "");
        if (telefone.length() <= 11) {
            telefone = "55" + telefone;
        }
        String whatsappLink = "https://wa.me/" + telefone + "?text="
            + URLEncoder.encode(mensagem, StandardCharsets.UTF_8);

        Map<String, String> result = new HashMap<>();
        result.put("status", "LINK_GERADO");
        result.put("canal", "WHATSAPP_LINK");
        result.put("destino", cliente.getTelefone());
        result.put("mensagem", mensagem);
        result.put("whatsappLink", whatsappLink);
        return result;
    }
}
