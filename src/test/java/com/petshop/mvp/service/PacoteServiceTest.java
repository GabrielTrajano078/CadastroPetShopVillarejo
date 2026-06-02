package com.petshop.mvp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import com.petshop.mvp.model.Pacote;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.repository.PacoteRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PacoteServiceTest {

    @Mock
    private PacoteRepository pacoteRepository;

    @Mock
    private ServicoService servicoService;

    @InjectMocks
    private PacoteService pacoteService;

    @Test
    void deveCalcularDescontoProporcionalDoPacote() {
        Pacote pacote = new Pacote();
        pacote.setId("pacote-1");
        pacote.setAtivo(true);
        pacote.setServicoIds(List.of("s1", "s2"));
        pacote.setPreco(new BigDecimal("80.00"));

        Servico banho = new Servico();
        banho.setId("s1");
        banho.setPreco(new BigDecimal("60.00"));
        banho.setAtivo(true);

        Servico tosa = new Servico();
        tosa.setId("s2");
        tosa.setPreco(new BigDecimal("40.00"));
        tosa.setAtivo(true);

        when(pacoteRepository.findById("pacote-1")).thenReturn(Optional.of(pacote));
        when(servicoService.buscarPorId("s1")).thenReturn(banho);
        when(servicoService.buscarPorId("s2")).thenReturn(tosa);

        BigDecimal desconto = pacoteService.calcularDescontoPacote("pacote-1", "s1");

        assertTrue(desconto.compareTo(new BigDecimal("12.00")) == 0);
    }
}
