package com.petshop.mvp.service;

import com.petshop.mvp.dto.relatorio.DashboardRelatorioResponse;
import com.petshop.mvp.dto.relatorio.DashboardRelatorioResponse.ServicoMaisUsadoItem;
import com.petshop.mvp.model.Agendamento;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.model.StatusAgendamento;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.AtendimentoRepository;
import com.petshop.mvp.repository.ClienteRepository;
import com.petshop.mvp.repository.PetRepository;
import com.petshop.mvp.repository.ServicoRepository;
import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class RelatorioService {

    private final ClienteRepository clienteRepository;
    private final PetRepository petRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final AtendimentoRepository atendimentoRepository;
    private final ServicoRepository servicoRepository;

    public RelatorioService(
        ClienteRepository clienteRepository,
        PetRepository petRepository,
        AgendamentoRepository agendamentoRepository,
        AtendimentoRepository atendimentoRepository,
        ServicoRepository servicoRepository
    ) {
        this.clienteRepository = clienteRepository;
        this.petRepository = petRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.atendimentoRepository = atendimentoRepository;
        this.servicoRepository = servicoRepository;
    }

    public DashboardRelatorioResponse dashboard() {
        LocalDate hoje = LocalDate.now();
        LocalDateTime inicioHoje = hoje.atStartOfDay();
        LocalDateTime fimHoje = hoje.atTime(LocalTime.MAX);

        YearMonth mesAtual = YearMonth.now();
        LocalDateTime inicioMes = mesAtual.atDay(1).atStartOfDay();
        LocalDateTime fimMes = mesAtual.atEndOfMonth().atTime(LocalTime.MAX);

        List<Agendamento> todos = agendamentoRepository.findAll();
        Map<String, Servico> servicosPorId = servicoRepository.findAll().stream()
            .collect(Collectors.toMap(Servico::getId, s -> s));

        long agendamentosHoje = todos.stream()
            .filter(a -> !a.getDataHora().isBefore(inicioHoje) && !a.getDataHora().isAfter(fimHoje))
            .filter(a -> a.getStatus() != StatusAgendamento.CANCELADO)
            .count();

        long pendentes = todos.stream()
            .filter(a -> a.getStatus() == StatusAgendamento.AGENDADO || a.getStatus() == StatusAgendamento.EM_ANDAMENTO)
            .filter(a -> !a.getDataHora().isBefore(LocalDateTime.now()))
            .count();

        Map<String, Long> contagemServico = new HashMap<>();
        atendimentoRepository.findAll().stream()
            .filter(a -> !a.getRealizadoEm().isBefore(inicioMes) && !a.getRealizadoEm().isAfter(fimMes))
            .forEach(a -> contagemServico.merge(a.getServicoId(), 1L, Long::sum));

        List<ServicoMaisUsadoItem> topServicos = contagemServico.entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder()))
            .limit(5)
            .map(entry -> {
                ServicoMaisUsadoItem item = new ServicoMaisUsadoItem();
                item.setServicoId(entry.getKey());
                Servico servico = servicosPorId.get(entry.getKey());
                item.setNome(servico != null ? servico.getNome() : entry.getKey());
                item.setQuantidade(entry.getValue());
                return item;
            })
            .toList();

        BigDecimal faturamento = atendimentoRepository.findAll().stream()
            .filter(a -> !a.getRealizadoEm().isBefore(inicioMes) && !a.getRealizadoEm().isAfter(fimMes))
            .map(a -> servicosPorId.get(a.getServicoId()))
            .filter(s -> s != null && s.getPreco() != null)
            .map(Servico::getPreco)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        DashboardRelatorioResponse response = new DashboardRelatorioResponse();
        response.setTotalClientes(clienteRepository.count());
        response.setTotalPets(petRepository.count());
        response.setAgendamentosHoje(agendamentosHoje);
        response.setAgendamentosPendentes(pendentes);
        response.setFaturamentoEstimadoMes(faturamento);
        response.setServicosMaisUsados(topServicos);
        return response;
    }

    public String exportarCsv() {
        DashboardRelatorioResponse dash = dashboard();
        StringBuilder csv = new StringBuilder();
        csv.append("metrica,valor\n");
        csv.append("total_clientes,").append(dash.getTotalClientes()).append('\n');
        csv.append("total_pets,").append(dash.getTotalPets()).append('\n');
        csv.append("agendamentos_hoje,").append(dash.getAgendamentosHoje()).append('\n');
        csv.append("agendamentos_pendentes,").append(dash.getAgendamentosPendentes()).append('\n');
        csv.append("faturamento_estimado_mes,").append(dash.getFaturamentoEstimadoMes()).append('\n');
        csv.append('\n');
        csv.append("servico,quantidade\n");
        for (ServicoMaisUsadoItem item : dash.getServicosMaisUsados()) {
            csv.append(item.getNome()).append(',').append(item.getQuantidade()).append('\n');
        }
        return csv.toString();
    }

    public byte[] exportarPdf() {
        DashboardRelatorioResponse dash = dashboard();
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16);
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 11);

            document.add(new Paragraph("Pet Shop Villarejo — Relatório", titleFont));
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Total de clientes: " + dash.getTotalClientes(), bodyFont));
            document.add(new Paragraph("Total de pets: " + dash.getTotalPets(), bodyFont));
            document.add(new Paragraph("Agendamentos hoje: " + dash.getAgendamentosHoje(), bodyFont));
            document.add(new Paragraph("Agendamentos pendentes: " + dash.getAgendamentosPendentes(), bodyFont));
            document.add(new Paragraph(
                "Faturamento estimado (mês): R$ " + dash.getFaturamentoEstimadoMes(), bodyFont));
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Serviços mais usados no mês:", titleFont));
            for (ServicoMaisUsadoItem item : dash.getServicosMaisUsados()) {
                document.add(new Paragraph(
                    "- " + item.getNome() + ": " + item.getQuantidade() + " atendimentos", bodyFont));
            }

            document.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Erro ao gerar PDF", ex);
        }
    }
}
