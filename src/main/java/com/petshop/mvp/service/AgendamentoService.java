package com.petshop.mvp.service;

import com.petshop.mvp.dto.agendamento.AgendamentoRequest;
import com.petshop.mvp.exception.BusinessException;
import com.petshop.mvp.exception.ResourceNotFoundException;
import com.petshop.mvp.model.Agendamento;
import com.petshop.mvp.model.Atendimento;
import com.petshop.mvp.model.StatusAgendamento;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.AtendimentoRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class AgendamentoService {

    private final AgendamentoRepository agendamentoRepository;
    private final AtendimentoRepository atendimentoRepository;
    private final PetService petService;
    private final ServicoService servicoService;

    public AgendamentoService(
        AgendamentoRepository agendamentoRepository,
        AtendimentoRepository atendimentoRepository,
        PetService petService,
        ServicoService servicoService
    ) {
        this.agendamentoRepository = agendamentoRepository;
        this.atendimentoRepository = atendimentoRepository;
        this.petService = petService;
        this.servicoService = servicoService;
    }

    public Agendamento criar(AgendamentoRequest request) {
        petService.buscarPorId(request.getPetId());
        servicoService.buscarPorId(request.getServicoId());
        validarDisponibilidade(request.getPetId(), request.getDataHora());
        return agendamentoRepository.save(request.toEntity());
    }

    public Page<Agendamento> listar(Pageable pageable) {
        return agendamentoRepository.findAll(pageable);
    }

    public Agendamento buscarPorId(String agendamentoId) {
        return agendamentoRepository.findById(agendamentoId)
            .orElseThrow(() -> new ResourceNotFoundException("Agendamento nao encontrado"));
    }

    public Agendamento atualizarStatus(String agendamentoId, StatusAgendamento status) {
        Agendamento existente = buscarPorId(agendamentoId);
        existente.setStatus(status);
        Agendamento salvo = agendamentoRepository.save(existente);

        if (status == StatusAgendamento.CONCLUIDO) {
            criarAtendimentoSeNecessario(salvo);
        }

        return salvo;
    }

    private void criarAtendimentoSeNecessario(Agendamento agendamento) {
        LocalDate data = agendamento.getDataHora().toLocalDate();
        LocalDateTime inicio = data.atStartOfDay();
        LocalDateTime fim = data.atTime(LocalTime.MAX);

        boolean jaExiste = atendimentoRepository.existsByPetIdAndServicoIdAndRealizadoEmBetween(
            agendamento.getPetId(),
            agendamento.getServicoId(),
            inicio,
            fim
        );

        if (!jaExiste) {
            Atendimento atendimento = new Atendimento();
            atendimento.setPetId(agendamento.getPetId());
            atendimento.setServicoId(agendamento.getServicoId());
            atendimento.setRealizadoEm(agendamento.getDataHora());
            atendimentoRepository.save(atendimento);
        }
    }

    private void validarDisponibilidade(String petId, LocalDateTime dataHora) {
        if (agendamentoRepository.existsByPetIdAndDataHora(petId, dataHora)) {
            throw new BusinessException("Horario indisponivel, escolha outro horario");
        }
    }
}
