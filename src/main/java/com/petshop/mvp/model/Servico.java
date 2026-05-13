package com.petshop.mvp.model;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "servicos")
public class Servico {

    @Id
    private String id;

    @NotBlank(message = "Nome do servico e obrigatorio")
    private String nome;

    @NotBlank(message = "Descricao e obrigatoria")
    private String descricao;

    @DecimalMin(value = "0.0", inclusive = false, message = "Preco deve ser maior que zero")
    private BigDecimal preco;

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

    public BigDecimal getPreco() {
        return preco;
    }

    public void setPreco(BigDecimal preco) {
        this.preco = preco;
    }
}
