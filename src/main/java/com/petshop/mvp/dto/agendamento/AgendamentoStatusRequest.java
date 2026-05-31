package com.petshop.mvp.dto.agendamento;

import com.petshop.mvp.model.StatusAgendamento;
import jakarta.validation.constraints.NotNull;

public class AgendamentoStatusRequest {

    @NotNull(message = "Status e obrigatorio")
    private StatusAgendamento status;

    public StatusAgendamento getStatus() {
        return status;
    }

    public void setStatus(StatusAgendamento status) {
        this.status = status;
    }
}
