package com.petshop.mvp.service;

import com.petshop.mvp.dto.cliente.ClienteRequest;
import com.petshop.mvp.dto.cliente.ClienteResponse;
import com.petshop.mvp.exception.BusinessException;
import com.petshop.mvp.exception.ResourceNotFoundException;
import com.petshop.mvp.model.Cliente;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.AtendimentoRepository;
import com.petshop.mvp.repository.ClienteRepository;
import com.petshop.mvp.repository.PetRepository;
import com.petshop.mvp.util.CpfValidator;
import com.petshop.mvp.util.TelefoneValidator;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import com.petshop.mvp.util.SearchUtils;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final PetRepository petRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final AtendimentoRepository atendimentoRepository;

    public ClienteService(
        ClienteRepository clienteRepository,
        PetRepository petRepository,
        AgendamentoRepository agendamentoRepository,
        AtendimentoRepository atendimentoRepository
    ) {
        this.clienteRepository = clienteRepository;
        this.petRepository = petRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.atendimentoRepository = atendimentoRepository;
    }

    public Cliente criar(ClienteRequest request) {
        validarCpf(request.getCpf());
        validarTelefone(request.getTelefone());
        String cpfNormalizado = CpfValidator.normalize(request.getCpf());
        clienteRepository.findByCpf(cpfNormalizado).ifPresent(existing -> {
            throw new BusinessException("Ja existe cliente cadastrado com este CPF");
        });
        Cliente cliente = request.toEntity();
        cliente.setCpf(cpfNormalizado);
        cliente.setCep(normalizarCep(request.getCep()));
        return clienteRepository.save(cliente);
    }

    public Page<Cliente> listar(Pageable pageable, String busca) {
        if (StringUtils.hasText(busca)) {
            return clienteRepository.search(SearchUtils.escapeRegex(busca), pageable);
        }
        return clienteRepository.findAll(pageable);
    }

    public Page<ClienteResponse> listarComContagemPets(Pageable pageable, String busca) {
        return listar(pageable, busca).map(
            cliente -> ClienteResponse.from(cliente, petRepository.countByClienteId(cliente.getId())));
    }

    public Cliente buscarPorId(String clienteId) {
        return clienteRepository.findById(clienteId)
            .orElseThrow(() -> new ResourceNotFoundException("Cliente nao encontrado"));
    }

    public Cliente atualizar(String clienteId, ClienteRequest request) {
        validarCpf(request.getCpf());
        validarTelefone(request.getTelefone());
        String cpfNormalizado = CpfValidator.normalize(request.getCpf());
        Cliente existente = buscarPorId(clienteId);
        clienteRepository.findByCpf(cpfNormalizado).ifPresent(outro -> {
            if (!outro.getId().equals(clienteId)) {
                throw new BusinessException("Ja existe cliente cadastrado com este CPF");
            }
        });
        existente.setNome(request.getNome());
        existente.setCpf(cpfNormalizado);
        existente.setTelefone(request.getTelefone());
        existente.setCep(normalizarCep(request.getCep()));
        existente.setEndereco(request.getEndereco());
        return clienteRepository.save(existente);
    }

    public void excluir(String clienteId) {
        buscarPorId(clienteId);
        List<Pet> petsDoCliente = petRepository.findByClienteId(clienteId);
        for (Pet pet : petsDoCliente) {
            String petId = pet.getId();
            atendimentoRepository.deleteByPetId(petId);
            agendamentoRepository.deleteByPetId(petId);
        }
        petRepository.deleteAll(petsDoCliente);
        clienteRepository.deleteById(clienteId);
    }

    private void validarCpf(String cpf) {
        if (!CpfValidator.isValid(cpf)) {
            throw new BusinessException("CPF invalido");
        }
    }

    private void validarTelefone(String telefone) {
        if (!TelefoneValidator.isValid(telefone)) {
            throw new BusinessException("Telefone invalido");
        }
    }

    private String normalizarCep(String cep) {
        if (cep == null || cep.isBlank()) {
            return null;
        }
        String digits = cep.replaceAll("\\D", "");
        if (digits.length() != 8) {
            throw new BusinessException("CEP invalido");
        }
        return digits;
    }
}
