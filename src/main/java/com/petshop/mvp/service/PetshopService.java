package com.petshop.mvp.service;

import com.petshop.mvp.exception.BusinessException;
import com.petshop.mvp.exception.ResourceNotFoundException;
import com.petshop.mvp.model.Agendamento;
import com.petshop.mvp.model.Atendimento;
import com.petshop.mvp.model.Cliente;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.model.StatusAgendamento;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.AtendimentoRepository;
import com.petshop.mvp.repository.ClienteRepository;
import com.petshop.mvp.repository.PetRepository;
import com.petshop.mvp.repository.ServicoRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PetshopService {

    private final ClienteRepository clienteRepository;
    private final PetRepository petRepository;
    private final ServicoRepository servicoRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final AtendimentoRepository atendimentoRepository;

    public PetshopService(
        ClienteRepository clienteRepository,
        PetRepository petRepository,
        ServicoRepository servicoRepository,
        AgendamentoRepository agendamentoRepository,
        AtendimentoRepository atendimentoRepository
    ) {
        this.clienteRepository = clienteRepository;
        this.petRepository = petRepository;
        this.servicoRepository = servicoRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.atendimentoRepository = atendimentoRepository;
    }

    public Cliente criarCliente(Cliente cliente) {
        clienteRepository.findByCpf(cliente.getCpf()).ifPresent(existing -> {
            throw new BusinessException("Ja existe cliente cadastrado com este CPF");
        });
        return clienteRepository.save(cliente);
    }

    public List<Cliente> listarClientes() {
        return clienteRepository.findAll();
    }

    public void excluirCliente(String clienteId) {
        buscarClientePorId(clienteId);
        List<Pet> petsDoCliente = petRepository.findByClienteId(clienteId);
        for (Pet pet : petsDoCliente) {
            String petId = pet.getId();
            atendimentoRepository.deleteByPetId(petId);
            agendamentoRepository.deleteByPetId(petId);
        }
        petRepository.deleteAll(petsDoCliente);
        clienteRepository.deleteById(clienteId);
    }

    public Pet criarPet(Pet pet) {
        buscarClientePorId(pet.getClienteId());
        return petRepository.save(pet);
    }

    public List<Pet> listarPets() {
        return petRepository.findAll();
    }

    public Servico criarServico(Servico servico) {
        return servicoRepository.save(servico);
    }

    public List<Servico> listarServicos() {
        return servicoRepository.findAll();
    }

    public Agendamento criarAgendamento(Agendamento agendamento) {
        buscarPetPorId(agendamento.getPetId());
        buscarServicoPorId(agendamento.getServicoId());
        validarDisponibilidade(agendamento.getDataHora());
        agendamento.setStatus(StatusAgendamento.AGENDADO);
        return agendamentoRepository.save(agendamento);
    }

    public List<Agendamento> listarAgendamentos() {
        return agendamentoRepository.findAll();
    }

    public Atendimento registrarAtendimento(Atendimento atendimento) {
        buscarPetPorId(atendimento.getPetId());
        buscarServicoPorId(atendimento.getServicoId());
        if (atendimento.getRealizadoEm() == null) {
            atendimento.setRealizadoEm(LocalDateTime.now());
        }
        return atendimentoRepository.save(atendimento);
    }

    public List<Atendimento> consultarHistoricoPet(String petId) {
        buscarPetPorId(petId);
        return atendimentoRepository.findByPetIdOrderByRealizadoEmDesc(petId);
    }

    private Cliente buscarClientePorId(String clienteId) {
        return clienteRepository.findById(clienteId)
            .orElseThrow(() -> new ResourceNotFoundException("Cliente nao encontrado"));
    }

    private Pet buscarPetPorId(String petId) {
        return petRepository.findById(petId)
            .orElseThrow(() -> new ResourceNotFoundException("Pet nao encontrado"));
    }

    private Servico buscarServicoPorId(String servicoId) {
        return servicoRepository.findById(servicoId)
            .orElseThrow(() -> new ResourceNotFoundException("Servico nao encontrado"));
    }

    private void validarDisponibilidade(LocalDateTime dataHora) {
        if (agendamentoRepository.existsByDataHora(dataHora)) {
            throw new BusinessException("Horario indisponivel, escolha outro horario");
        }
    }
}
