package com.petshop.mvp.dto.atendimento;

import com.petshop.mvp.model.Atendimento;
import com.petshop.mvp.model.FormaPagamento;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AtendimentoResponse {

    private String id;
    private String petId;
    private String servicoId;
    private String observacao;
    private LocalDateTime realizadoEm;
    private FormaPagamento formaPagamento;
    private BigDecimal desconto;
    private String pacoteId;

    public static AtendimentoResponse from(Atendimento atendimento) {
        AtendimentoResponse response = new AtendimentoResponse();
        response.setId(atendimento.getId());
        response.setPetId(atendimento.getPetId());
        response.setServicoId(atendimento.getServicoId());
        response.setObservacao(atendimento.getObservacao());
        response.setRealizadoEm(atendimento.getRealizadoEm());
        response.setFormaPagamento(atendimento.getFormaPagamento());
        response.setDesconto(atendimento.getDesconto());
        response.setPacoteId(atendimento.getPacoteId());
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

    public FormaPagamento getFormaPagamento() {
        return formaPagamento;
    }

    public void setFormaPagamento(FormaPagamento formaPagamento) {
        this.formaPagamento = formaPagamento;
    }

    public BigDecimal getDesconto() {
        return desconto;
    }

    public void setDesconto(BigDecimal desconto) {
        this.desconto = desconto;
    }

    public String getPacoteId() {
        return pacoteId;
    }

    public void setPacoteId(String pacoteId) {
        this.pacoteId = pacoteId;
    }
}
