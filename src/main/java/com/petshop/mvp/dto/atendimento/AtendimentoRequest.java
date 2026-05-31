package com.petshop.mvp.dto.atendimento;

import com.petshop.mvp.model.Atendimento;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public class AtendimentoRequest {

    @NotNull(message = "Pet e obrigatorio")
    private String petId;

    @NotNull(message = "Servico e obrigatorio")
    private String servicoId;

    private String observacao;
    private LocalDateTime realizadoEm;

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

    public String getObservacao() {
        return observacao;
    }

    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }

    public LocalDateTime getRealizadoEm() {
        return realizadoEm;
    }

    public void setRealizadoEm(LocalDateTime realizadoEm) {
        this.realizadoEm = realizadoEm;
    }

    public Atendimento toEntity() {
        Atendimento atendimento = new Atendimento();
        atendimento.setPetId(petId);
        atendimento.setServicoId(servicoId);
        atendimento.setObservacao(observacao);
        atendimento.setRealizadoEm(realizadoEm);
        return atendimento;
    }
}
