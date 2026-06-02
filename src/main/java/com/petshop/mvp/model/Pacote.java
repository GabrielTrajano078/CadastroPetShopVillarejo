package com.petshop.mvp.model;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "pacotes")
public class Pacote extends AuditableDocument {

    @Id
    private String id;

    private String nome;
    private String descricao;
    private List<String> servicoIds = new ArrayList<>();
    private BigDecimal preco;
    private boolean ativo = true;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public List<String> getServicoIds() {
        return servicoIds;
    }

    public void setServicoIds(List<String> servicoIds) {
        this.servicoIds = servicoIds != null ? servicoIds : new ArrayList<>();
    }

    public BigDecimal getPreco() {
        return preco;
    }

    public void setPreco(BigDecimal preco) {
        this.preco = preco;
    }

    public boolean isAtivo() {
        return ativo;
    }

    public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }
}
