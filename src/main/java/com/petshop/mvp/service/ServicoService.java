package com.petshop.mvp.service;

import com.petshop.mvp.dto.servico.ServicoRequest;
import com.petshop.mvp.exception.ResourceNotFoundException;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.repository.ServicoRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import com.petshop.mvp.util.SearchUtils;

@Service
public class ServicoService {

    private final ServicoRepository servicoRepository;

    public ServicoService(ServicoRepository servicoRepository) {
        this.servicoRepository = servicoRepository;
    }

    public Servico criar(ServicoRequest request) {
        return servicoRepository.save(request.toEntity());
    }

    public Page<Servico> listar(Pageable pageable, String busca) {
        if (StringUtils.hasText(busca)) {
            return servicoRepository.searchAtivos(SearchUtils.escapeRegex(busca), pageable);
        }
        return servicoRepository.findByAtivoTrue(pageable);
    }

    public Servico buscarPorId(String servicoId) {
        return servicoRepository.findById(servicoId)
            .filter(Servico::isAtivo)
            .orElseThrow(() -> new ResourceNotFoundException("Servico nao encontrado"));
    }

    public Servico buscarPorIdIncluindoInativo(String servicoId) {
        return servicoRepository.findById(servicoId)
            .orElseThrow(() -> new ResourceNotFoundException("Servico nao encontrado"));
    }

    public Servico atualizar(String servicoId, ServicoRequest request) {
        Servico existente = buscarPorIdIncluindoInativo(servicoId);
        if (!existente.isAtivo()) {
            throw new ResourceNotFoundException("Servico nao encontrado");
        }
        existente.setNome(request.getNome());
        existente.setDescricao(request.getDescricao() != null ? request.getDescricao() : "");
        existente.setPreco(request.getPreco());
        return servicoRepository.save(existente);
    }

    public void excluir(String servicoId) {
        Servico existente = buscarPorIdIncluindoInativo(servicoId);
        existente.setAtivo(false);
        servicoRepository.save(existente);
    }
}
