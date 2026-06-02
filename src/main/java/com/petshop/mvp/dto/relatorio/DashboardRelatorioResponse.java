package com.petshop.mvp.dto.relatorio;

import java.math.BigDecimal;
import java.util.List;

public class DashboardRelatorioResponse {

    private long totalClientes;
    private long totalPets;
    private long agendamentosHoje;
    private long agendamentosPendentes;
    private BigDecimal faturamentoEstimadoMes;
    private List<ServicoMaisUsadoItem> servicosMaisUsados;

    public long getTotalClientes() {
        return totalClientes;
    }

    public void setTotalClientes(long totalClientes) {
        this.totalClientes = totalClientes;
    }

    public long getTotalPets() {
        return totalPets;
    }

    public void setTotalPets(long totalPets) {
        this.totalPets = totalPets;
    }

    public long getAgendamentosHoje() {
        return agendamentosHoje;
    }

    public void setAgendamentosHoje(long agendamentosHoje) {
        this.agendamentosHoje = agendamentosHoje;
    }

    public long getAgendamentosPendentes() {
        return agendamentosPendentes;
    }

    public void setAgendamentosPendentes(long agendamentosPendentes) {
        this.agendamentosPendentes = agendamentosPendentes;
    }

    public BigDecimal getFaturamentoEstimadoMes() {
        return faturamentoEstimadoMes;
    }

    public void setFaturamentoEstimadoMes(BigDecimal faturamentoEstimadoMes) {
        this.faturamentoEstimadoMes = faturamentoEstimadoMes;
    }

    public List<ServicoMaisUsadoItem> getServicosMaisUsados() {
        return servicosMaisUsados;
    }

    public void setServicosMaisUsados(List<ServicoMaisUsadoItem> servicosMaisUsados) {
        this.servicosMaisUsados = servicosMaisUsados;
    }

    public static class ServicoMaisUsadoItem {
        private String servicoId;
        private String nome;
        private long quantidade;

        public String getServicoId() {
            return servicoId;
        }

        public void setServicoId(String servicoId) {
            this.servicoId = servicoId;
        }

        public String getNome() {
            return nome;
        }

        public void setNome(String nome) {
            this.nome = nome;
        }

        public long getQuantidade() {
            return quantidade;
        }

        public void setQuantidade(long quantidade) {
            this.quantidade = quantidade;
        }
    }
}
