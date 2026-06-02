package com.petshop.mvp.model;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "atendimentos")
public class Atendimento {

    @Id
    private String id;

    @NotNull(message = "Pet e obrigatorio")
    private String petId;

    @NotNull(message = "Servico e obrigatorio")
    private String servicoId;

    private String observacao;
    private LocalDateTime realizadoEm = LocalDateTime.now();
    private FormaPagamento formaPagamento;
    private BigDecimal desconto;
    private String pacoteId;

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
