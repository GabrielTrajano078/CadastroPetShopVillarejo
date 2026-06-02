package com.petshop.mvp.service;

import com.petshop.mvp.dto.busca.BuscaGlobalResponse;
import com.petshop.mvp.dto.cliente.ClienteResponse;
import com.petshop.mvp.dto.pet.PetResponse;
import com.petshop.mvp.dto.servico.ServicoResponse;
import com.petshop.mvp.model.Cliente;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.repository.ClienteRepository;
import com.petshop.mvp.repository.PetRepository;
import com.petshop.mvp.repository.ServicoRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;

@Service
public class BuscaService {

    private final ClienteRepository clienteRepository;
    private final PetRepository petRepository;
    private final ServicoRepository servicoRepository;

    public BuscaService(
        ClienteRepository clienteRepository,
        PetRepository petRepository,
        ServicoRepository servicoRepository
    ) {
        this.clienteRepository = clienteRepository;
        this.petRepository = petRepository;
        this.servicoRepository = servicoRepository;
    }

    public BuscaGlobalResponse buscar(String termo) {
        String q = termo == null ? "" : termo.trim().toLowerCase(Locale.ROOT);
        BuscaGlobalResponse response = new BuscaGlobalResponse();

        if (q.isEmpty()) {
            response.setClientes(List.of());
            response.setPets(List.of());
            response.setServicos(List.of());
            return response;
        }

        List<ClienteResponse> clientes = clienteRepository.findAll().stream()
            .filter(c -> matches(q, c.getNome(), c.getCpf(), c.getTelefone(), c.getEndereco()))
            .map(ClienteResponse::from)
            .limit(10)
            .toList();

        List<PetResponse> pets = petRepository.findAll().stream()
            .filter(p -> {
                String tutor = clienteRepository.findById(p.getClienteId()).map(Cliente::getNome).orElse("");
                return matches(q, p.getNome(), p.getEspecie(), p.getRaca(), tutor);
            })
            .map(PetResponse::from)
            .limit(10)
            .toList();

        List<ServicoResponse> servicos = servicoRepository.findByAtivoTrue().stream()
            .filter(s -> matches(q, s.getNome(), s.getDescricao(), String.valueOf(s.getPreco())))
            .map(ServicoResponse::from)
            .limit(10)
            .toList();

        response.setClientes(clientes);
        response.setPets(pets);
        response.setServicos(servicos);
        return response;
    }

    private boolean matches(String q, String... campos) {
        for (String campo : campos) {
            if (campo != null && campo.toLowerCase(Locale.ROOT).contains(q)) {
                return true;
            }
        }
        return false;
    }
}
