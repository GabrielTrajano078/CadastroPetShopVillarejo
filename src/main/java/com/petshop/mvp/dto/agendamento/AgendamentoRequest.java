package com.petshop.mvp.dto.agendamento;

import com.petshop.mvp.model.Agendamento;
import com.petshop.mvp.model.StatusAgendamento;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public class AgendamentoRequest {

    @NotNull(message = "Pet e obrigatorio")
    private String petId;

    @NotNull(message = "Servico e obrigatorio")
    private String servicoId;

    @NotNull(message = "Data e horario sao obrigatorios")
    @Future(message = "Agendamento deve ser no futuro")
    private LocalDateTime dataHora;

    private StatusAgendamento status;

    public String getPetId() {
        return petId;
    }

    public void setPetId(String petId) {
        this.petId = petId;
    }

    public String getServicoId() {
        return servicoId;
    }

    public void setServicoId(String servicoId) {
        this.servicoId = servicoId;
    }

    public LocalDateTime getDataHora() {
        return dataHora;
    }

    public void setDataHora(LocalDateTime dataHora) {
        this.dataHora = dataHora;
    }

    public StatusAgendamento getStatus() {
        return status;
    }

    public void setStatus(StatusAgendamento status) {
        this.status = status;
    }

    public Agendamento toEntity() {
        Agendamento agendamento = new Agendamento();
        agendamento.setPetId(petId);
        agendamento.setServicoId(servicoId);
        agendamento.setDataHora(dataHora);
        agendamento.setStatus(status != null ? status : StatusAgendamento.AGENDADO);
        return agendamento;
    }
}
