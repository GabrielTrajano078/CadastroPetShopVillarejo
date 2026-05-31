package com.petshop.mvp.dto.servico;

import com.petshop.mvp.model.Servico;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ServicoRequest {

    @NotBlank(message = "Nome do servico e obrigatorio")
    private String nome;

    private String descricao;

    @NotNull(message = "Preco e obrigatorio")
    @DecimalMin(value = "0.0", inclusive = false, message = "Preco deve ser maior que zero")
    private BigDecimal preco;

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

    public Servico toEntity() {
        Servico servico = new Servico();
        servico.setNome(nome);
        servico.setDescricao(descricao != null ? descricao : "");
        servico.setPreco(preco);
        servico.setAtivo(true);
        return servico;
    }
}
