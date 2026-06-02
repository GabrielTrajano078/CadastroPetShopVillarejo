package com.petshop.mvp.service;

import com.petshop.mvp.dto.atendimento.AtendimentoRequest;
import com.petshop.mvp.model.Atendimento;
import com.petshop.mvp.repository.AtendimentoRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class AtendimentoService {

    private final AtendimentoRepository atendimentoRepository;
    private final PetService petService;
    private final ServicoService servicoService;
    private final PacoteService pacoteService;

    public AtendimentoService(
        AtendimentoRepository atendimentoRepository,
        PetService petService,
        ServicoService servicoService,
        PacoteService pacoteService
    ) {
        this.atendimentoRepository = atendimentoRepository;
        this.petService = petService;
        this.servicoService = servicoService;
        this.pacoteService = pacoteService;
    }

    public Atendimento registrar(AtendimentoRequest request) {
        petService.buscarPorId(request.getPetId());
        servicoService.buscarPorId(request.getServicoId());
        Atendimento atendimento = request.toEntity();
        if (request.getPacoteId() != null && !request.getPacoteId().isBlank()) {
            BigDecimal descontoPacote = pacoteService.calcularDescontoPacote(request.getPacoteId(), request.getServicoId());
            if (request.getDesconto() == null || request.getDesconto().compareTo(BigDecimal.ZERO) == 0) {
                atendimento.setDesconto(descontoPacote);
            }
        }
        if (atendimento.getRealizadoEm() == null) {
            atendimento.setRealizadoEm(LocalDateTime.now());
        }
        return atendimentoRepository.save(atendimento);
    }

    public Page<Atendimento> consultarHistoricoPet(String petId, Pageable pageable) {
        petService.buscarPorId(petId);
        return atendimentoRepository.findByPetIdOrderByRealizadoEmDesc(petId, pageable);
    }
}
