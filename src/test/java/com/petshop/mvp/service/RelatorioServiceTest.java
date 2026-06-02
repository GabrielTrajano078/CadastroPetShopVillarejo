package com.petshop.mvp.service;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import com.petshop.mvp.dto.relatorio.DashboardRelatorioResponse;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.AtendimentoRepository;
import com.petshop.mvp.repository.ClienteRepository;
import com.petshop.mvp.repository.PetRepository;
import com.petshop.mvp.repository.ServicoRepository;
import java.math.BigDecimal;
import java.util.Collections;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class RelatorioServiceTest {

    @Mock
    private ClienteRepository clienteRepository;

    @Mock
    private PetRepository petRepository;

    @Mock
    private AgendamentoRepository agendamentoRepository;

    @Mock
    private AtendimentoRepository atendimentoRepository;

    @Mock
    private ServicoRepository servicoRepository;

    @InjectMocks
    private RelatorioService relatorioService;

    @Test
    void deveExportarCsvComMetricas() {
        when(clienteRepository.count()).thenReturn(2L);
        when(petRepository.count()).thenReturn(3L);
        when(agendamentoRepository.findAll()).thenReturn(Collections.emptyList());
        when(atendimentoRepository.findAll()).thenReturn(Collections.emptyList());
        when(servicoRepository.findAll()).thenReturn(Collections.emptyList());

        String csv = relatorioService.exportarCsv();

        assertTrue(csv.contains("total_clientes,2"));
        assertTrue(csv.contains("total_pets,3"));
    }

    @Test
    void deveGerarPdfComConteudo() {
        when(clienteRepository.count()).thenReturn(1L);
        when(petRepository.count()).thenReturn(1L);
        when(agendamentoRepository.findAll()).thenReturn(Collections.emptyList());
        when(atendimentoRepository.findAll()).thenReturn(Collections.emptyList());
        when(servicoRepository.findAll()).thenReturn(Collections.emptyList());

        byte[] pdf = relatorioService.exportarPdf();

        assertNotNull(pdf);
        assertTrue(pdf.length > 100);
        assertTrue(pdf[0] == '%' && pdf[1] == 'P');
    }
}
