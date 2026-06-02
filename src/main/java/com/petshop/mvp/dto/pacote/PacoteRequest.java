package com.petshop.mvp.dto.pacote;

import com.petshop.mvp.model.Pacote;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public class PacoteRequest {

    @NotBlank(message = "Nome do pacote e obrigatorio")
    private String nome;

    private String descricao;

    @NotEmpty(message = "Selecione ao menos um servico")
    private List<String> servicoIds;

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

    public List<String> getServicoIds() {
        return servicoIds;
    }

    public void setServicoIds(List<String> servicoIds) {
        this.servicoIds = servicoIds;
    }

    public BigDecimal getPreco() {
        return preco;
    }

    public void setPreco(BigDecimal preco) {
        this.preco = preco;
    }

    public Pacote toEntity() {
        Pacote pacote = new Pacote();
        pacote.setNome(nome);
        pacote.setDescricao(descricao != null ? descricao : "");
        pacote.setServicoIds(servicoIds);
        pacote.setPreco(preco);
        pacote.setAtivo(true);
        return pacote;
    }
}
