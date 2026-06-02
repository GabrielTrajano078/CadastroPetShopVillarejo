package com.petshop.mvp.dto.pacote;

import com.petshop.mvp.model.Pacote;
import java.math.BigDecimal;
import java.util.List;

public class PacoteResponse {

    private String id;
    private String nome;
    private String descricao;
    private List<String> servicoIds;
    private BigDecimal preco;

    public static PacoteResponse from(Pacote pacote) {
        PacoteResponse response = new PacoteResponse();
        response.id = pacote.getId();
        response.nome = pacote.getNome();
        response.descricao = pacote.getDescricao();
        response.servicoIds = pacote.getServicoIds();
        response.preco = pacote.getPreco();
        return response;
    }

    public String getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public List<String> getServicoIds() {
        return servicoIds;
    }

    public BigDecimal getPreco() {
        return preco;
    }
}
