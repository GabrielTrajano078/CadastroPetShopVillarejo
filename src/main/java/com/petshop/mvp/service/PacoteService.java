package com.petshop.mvp.service;

import com.petshop.mvp.dto.pacote.PacoteRequest;
import com.petshop.mvp.exception.BusinessException;
import com.petshop.mvp.exception.ResourceNotFoundException;
import com.petshop.mvp.model.Pacote;
import com.petshop.mvp.repository.PacoteRepository;
import com.petshop.mvp.util.SearchUtils;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class PacoteService {

    private final PacoteRepository pacoteRepository;
    private final ServicoService servicoService;

    public PacoteService(PacoteRepository pacoteRepository, ServicoService servicoService) {
        this.pacoteRepository = pacoteRepository;
        this.servicoService = servicoService;
    }

    public Pacote criar(PacoteRequest request) {
        validarServicos(request.getServicoIds());
        return pacoteRepository.save(request.toEntity());
    }

    public Page<Pacote> listar(Pageable pageable, String busca) {
        if (StringUtils.hasText(busca)) {
            return pacoteRepository.searchAtivos(SearchUtils.escapeRegex(busca), pageable);
        }
        return pacoteRepository.findByAtivoTrue(pageable);
    }

    public Pacote buscarPorId(String pacoteId) {
        return pacoteRepository.findById(pacoteId)
            .filter(Pacote::isAtivo)
            .orElseThrow(() -> new ResourceNotFoundException("Pacote nao encontrado"));
    }

    public Pacote buscarPorIdIncluindoInativo(String pacoteId) {
        return pacoteRepository.findById(pacoteId)
            .orElseThrow(() -> new ResourceNotFoundException("Pacote nao encontrado"));
    }

    public Pacote atualizar(String pacoteId, PacoteRequest request) {
        Pacote existente = buscarPorIdIncluindoInativo(pacoteId);
        if (!existente.isAtivo()) {
            throw new ResourceNotFoundException("Pacote nao encontrado");
        }
        validarServicos(request.getServicoIds());
        existente.setNome(request.getNome());
        existente.setDescricao(request.getDescricao() != null ? request.getDescricao() : "");
        existente.setServicoIds(request.getServicoIds());
        existente.setPreco(request.getPreco());
        return pacoteRepository.save(existente);
    }

    public void excluir(String pacoteId) {
        Pacote existente = buscarPorIdIncluindoInativo(pacoteId);
        existente.setAtivo(false);
        pacoteRepository.save(existente);
    }

    public BigDecimal calcularDescontoPacote(String pacoteId, String servicoId) {
        Pacote pacote = buscarPorId(pacoteId);
        if (!pacote.getServicoIds().contains(servicoId)) {
            throw new BusinessException("Servico nao faz parte deste pacote");
        }

        BigDecimal somaServicos = pacote.getServicoIds().stream()
            .map(id -> servicoService.buscarPorId(id).getPreco())
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (somaServicos.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }

        BigDecimal precoServico = servicoService.buscarPorId(servicoId).getPreco();
        BigDecimal proporcao = precoServico.divide(somaServicos, 6, RoundingMode.HALF_UP);
        BigDecimal precoProporcional = pacote.getPreco().multiply(proporcao).setScale(2, RoundingMode.HALF_UP);
        BigDecimal desconto = precoServico.subtract(precoProporcional);
        return desconto.max(BigDecimal.ZERO);
    }

    private void validarServicos(List<String> servicoIds) {
        if (servicoIds == null || servicoIds.isEmpty()) {
            throw new BusinessException("Pacote deve conter ao menos um servico");
        }
        for (String servicoId : servicoIds) {
            servicoService.buscarPorId(servicoId);
        }
    }
}
