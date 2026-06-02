package com.petshop.mvp.service;

import com.petshop.mvp.dto.agendamento.AgendamentoResponse;
import com.petshop.mvp.dto.atendimento.AtendimentoResponse;
import com.petshop.mvp.dto.pet.PetFichaResponse;
import com.petshop.mvp.dto.pet.PetRequest;
import com.petshop.mvp.dto.pet.PetResponse;
import com.petshop.mvp.exception.ResourceNotFoundException;
import com.petshop.mvp.model.Cliente;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.AtendimentoRepository;
import com.petshop.mvp.repository.PetRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import com.petshop.mvp.util.SearchUtils;

@Service
public class PetService {

    private final PetRepository petRepository;
    private final ClienteService clienteService;
    private final AgendamentoRepository agendamentoRepository;
    private final AtendimentoRepository atendimentoRepository;

    public PetService(
        PetRepository petRepository,
        ClienteService clienteService,
        AgendamentoRepository agendamentoRepository,
        AtendimentoRepository atendimentoRepository
    ) {
        this.petRepository = petRepository;
        this.clienteService = clienteService;
        this.agendamentoRepository = agendamentoRepository;
        this.atendimentoRepository = atendimentoRepository;
    }

    public Pet criar(PetRequest request) {
        clienteService.buscarPorId(request.getClienteId());
        return petRepository.save(request.toEntity());
    }

    public Page<Pet> listar(Pageable pageable, String busca) {
        if (StringUtils.hasText(busca)) {
            return petRepository.search(SearchUtils.escapeRegex(busca), pageable);
        }
        return petRepository.findAll(pageable);
    }

    public Pet buscarPorId(String petId) {
        return petRepository.findById(petId)
            .orElseThrow(() -> new ResourceNotFoundException("Pet nao encontrado"));
    }

    public Pet atualizar(String petId, PetRequest request) {
        Pet existente = buscarPorId(petId);
        clienteService.buscarPorId(request.getClienteId());
        existente.setNome(request.getNome());
        existente.setEspecie(request.getEspecie());
        existente.setRaca(request.getRaca());
        existente.setIdade(request.getIdade());
        existente.setClienteId(request.getClienteId());
        existente.setFotoUrl(request.getFotoUrl());
        existente.setObservacoesClinicas(request.getObservacoesClinicas());
        return petRepository.save(existente);
    }

    public PetFichaResponse buscarFicha(String petId) {
        Pet pet = buscarPorId(petId);
        Cliente cliente = clienteService.buscarPorId(pet.getClienteId());

        PetFichaResponse ficha = new PetFichaResponse();
        ficha.setPet(PetResponse.from(pet));
        ficha.setClienteNome(cliente.getNome());
        ficha.setAgendamentos(
            agendamentoRepository.findByPetId(petId).stream().map(AgendamentoResponse::from).toList());
        ficha.setAtendimentos(
            atendimentoRepository.findByPetIdOrderByRealizadoEmDesc(petId).stream()
                .map(AtendimentoResponse::from)
                .toList());
        return ficha;
    }

    public void excluir(String petId) {
        buscarPorId(petId);
        atendimentoRepository.deleteByPetId(petId);
        agendamentoRepository.deleteByPetId(petId);
        petRepository.deleteById(petId);
    }
}
