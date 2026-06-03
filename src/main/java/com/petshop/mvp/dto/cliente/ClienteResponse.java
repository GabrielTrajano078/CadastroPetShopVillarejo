package com.petshop.mvp.dto.cliente;

import com.petshop.mvp.model.Cliente;
import java.time.LocalDateTime;

public class ClienteResponse {

    private String id;
    private String nome;
    private String cpf;
    private String telefone;
    private String cep;
    private String endereco;
    private long quantidadePets;
    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;
    private String criadoPor;
    private String atualizadoPor;

    public static ClienteResponse from(Cliente cliente) {
        return from(cliente, 0);
    }

    public static ClienteResponse from(Cliente cliente, long quantidadePets) {
        ClienteResponse response = new ClienteResponse();
        response.setId(cliente.getId());
        response.setNome(cliente.getNome());
        response.setCpf(cliente.getCpf());
        response.setTelefone(cliente.getTelefone());
        response.setCep(cliente.getCep());
        response.setEndereco(cliente.getEndereco());
        response.setQuantidadePets(quantidadePets);
        response.setCriadoEm(cliente.getCriadoEm());
        response.setAtualizadoEm(cliente.getAtualizadoEm());
        response.setCriadoPor(cliente.getCriadoPor());
        response.setAtualizadoPor(cliente.getAtualizadoPor());
        return response;
    }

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

    public String getCpf() {
        return cpf;
    }

    public void setCpf(String cpf) {
        this.cpf = cpf;
    }

    public String getTelefone() {
        return telefone;
    }

    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }

    public String getCep() {
        return cep;
    }

    public void setCep(String cep) {
        this.cep = cep;
    }

    public String getEndereco() {
        return endereco;
    }

    public void setEndereco(String endereco) {
        this.endereco = endereco;
    }

    public long getQuantidadePets() {
        return quantidadePets;
    }

    public void setQuantidadePets(long quantidadePets) {
        this.quantidadePets = quantidadePets;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(LocalDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public LocalDateTime getAtualizadoEm() {
        return atualizadoEm;
    }

    public void setAtualizadoEm(LocalDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }

    public String getCriadoPor() {
        return criadoPor;
    }

    public void setCriadoPor(String criadoPor) {
        this.criadoPor = criadoPor;
    }

    public String getAtualizadoPor() {
        return atualizadoPor;
    }

    public void setAtualizadoPor(String atualizadoPor) {
        this.atualizadoPor = atualizadoPor;
    }
}
