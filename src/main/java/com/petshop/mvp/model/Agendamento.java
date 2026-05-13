package com.petshop.mvp.model;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "agendamentos")
@CompoundIndex(def = "{'petId': 1, 'dataHora': 1}", unique = true)
public class Agendamento {

    @Id
    private String id;

    @NotNull(message = "Pet e obrigatorio")
    private String petId;

    @NotNull(message = "Servico e obrigatorio")
    private String servicoId;

    @NotNull(message = "Data e horario sao obrigatorios")
    @Future(message = "Agendamento deve ser no futuro")
    private LocalDateTime dataHora;

    private StatusAgendamento status = StatusAgendamento.AGENDADO;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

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
}
