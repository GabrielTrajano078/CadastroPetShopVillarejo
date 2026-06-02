package com.petshop.mvp.dto.atendimento;

import com.petshop.mvp.model.Atendimento;
import com.petshop.mvp.model.FormaPagamento;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AtendimentoRequest {

    @NotNull(message = "Pet e obrigatorio")
    private String petId;

    @NotNull(message = "Servico e obrigatorio")
    private String servicoId;

    private String observacao;
    private LocalDateTime realizadoEm;
    private FormaPagamento formaPagamento;
    private BigDecimal desconto;
    private String pacoteId;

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

    public Atendimento toEntity() {
        Atendimento atendimento = new Atendimento();
        atendimento.setPetId(petId);
        atendimento.setServicoId(servicoId);
        atendimento.setObservacao(observacao);
        atendimento.setRealizadoEm(realizadoEm);
        atendimento.setFormaPagamento(formaPagamento);
        atendimento.setDesconto(desconto);
        atendimento.setPacoteId(pacoteId);
        return atendimento;
    }
}
