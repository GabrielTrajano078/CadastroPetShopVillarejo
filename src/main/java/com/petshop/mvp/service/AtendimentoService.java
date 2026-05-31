package com.petshop.mvp.service;

import com.petshop.mvp.dto.atendimento.AtendimentoRequest;
import com.petshop.mvp.model.Atendimento;
import com.petshop.mvp.repository.AtendimentoRepository;
import java.time.LocalDateTime;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class AtendimentoService {

    private final AtendimentoRepository atendimentoRepository;
    private final PetService petService;
    private final ServicoService servicoService;

    public AtendimentoService(
        AtendimentoRepository atendimentoRepository,
        PetService petService,
        ServicoService servicoService
    ) {
        this.atendimentoRepository = atendimentoRepository;
        this.petService = petService;
        this.servicoService = servicoService;
    }

    public Atendimento registrar(AtendimentoRequest request) {
        petService.buscarPorId(request.getPetId());
        servicoService.buscarPorId(request.getServicoId());
        Atendimento atendimento = request.toEntity();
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
