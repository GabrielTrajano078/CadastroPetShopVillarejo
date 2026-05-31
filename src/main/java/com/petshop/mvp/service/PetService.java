package com.petshop.mvp.service;

import com.petshop.mvp.dto.pet.PetRequest;
import com.petshop.mvp.exception.ResourceNotFoundException;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.AtendimentoRepository;
import com.petshop.mvp.repository.PetRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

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

    public Page<Pet> listar(Pageable pageable) {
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
        return petRepository.save(existente);
    }

    public void excluir(String petId) {
        buscarPorId(petId);
        atendimentoRepository.deleteByPetId(petId);
        agendamentoRepository.deleteByPetId(petId);
        petRepository.deleteById(petId);
    }
}
