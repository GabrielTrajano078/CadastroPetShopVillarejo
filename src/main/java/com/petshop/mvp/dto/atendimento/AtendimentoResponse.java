package com.petshop.mvp.dto.atendimento;

import com.petshop.mvp.model.Atendimento;
import java.time.LocalDateTime;

public class AtendimentoResponse {

    private String id;
    private String petId;
    private String servicoId;
    private String observacao;
    private LocalDateTime realizadoEm;

    public static AtendimentoResponse from(Atendimento atendimento) {
        AtendimentoResponse response = new AtendimentoResponse();
        response.setId(atendimento.getId());
        response.setPetId(atendimento.getPetId());
        response.setServicoId(atendimento.getServicoId());
        response.setObservacao(atendimento.getObservacao());
        response.setRealizadoEm(atendimento.getRealizadoEm());
        return response;
    }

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
}
