package com.petshop.mvp.dto.pet;

import com.petshop.mvp.dto.agendamento.AgendamentoResponse;
import com.petshop.mvp.dto.atendimento.AtendimentoResponse;
import java.util.List;

public class PetFichaResponse {

    private PetResponse pet;
    private String clienteNome;
    private List<AgendamentoResponse> agendamentos;
    private List<AtendimentoResponse> atendimentos;

    public PetResponse getPet() {
        return pet;
    }

    public void setPet(PetResponse pet) {
        this.pet = pet;
    }

    public String getClienteNome() {
        return clienteNome;
    }

    public void setClienteNome(String clienteNome) {
        this.clienteNome = clienteNome;
    }

    public List<AgendamentoResponse> getAgendamentos() {
        return agendamentos;
    }

    public void setAgendamentos(List<AgendamentoResponse> agendamentos) {
        this.agendamentos = agendamentos;
    }

    public List<AtendimentoResponse> getAtendimentos() {
        return atendimentos;
    }

    public void setAtendimentos(List<AtendimentoResponse> atendimentos) {
        this.atendimentos = atendimentos;
    }
}
