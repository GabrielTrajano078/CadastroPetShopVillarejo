package com.petshop.mvp.dto.pet;

import com.petshop.mvp.model.Pet;
import java.time.LocalDateTime;

public class PetResponse {

    private String id;
    private String nome;
    private String especie;
    private String raca;
    private int idade;
    private String clienteId;
    private String fotoUrl;
    private String observacoesClinicas;
    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;
    private String criadoPor;
    private String atualizadoPor;

    public static PetResponse from(Pet pet) {
        PetResponse response = new PetResponse();
        response.setId(pet.getId());
        response.setNome(pet.getNome());
        response.setEspecie(pet.getEspecie());
        response.setRaca(pet.getRaca());
        response.setIdade(pet.getIdade());
        response.setClienteId(pet.getClienteId());
        response.setFotoUrl(pet.getFotoUrl());
        response.setObservacoesClinicas(pet.getObservacoesClinicas());
        response.setCriadoEm(pet.getCriadoEm());
        response.setAtualizadoEm(pet.getAtualizadoEm());
        response.setCriadoPor(pet.getCriadoPor());
        response.setAtualizadoPor(pet.getAtualizadoPor());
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

    public String getEspecie() {
        return especie;
    }

    public void setEspecie(String especie) {
        this.especie = especie;
    }

    public String getRaca() {
        return raca;
    }

    public void setRaca(String raca) {
        this.raca = raca;
    }

    public int getIdade() {
        return idade;
    }

    public void setIdade(int idade) {
        this.idade = idade;
    }

    public String getClienteId() {
        return clienteId;
    }

    public void setClienteId(String clienteId) {
        this.clienteId = clienteId;
    }

    public String getFotoUrl() {
        return fotoUrl;
    }

    public void setFotoUrl(String fotoUrl) {
        this.fotoUrl = fotoUrl;
    }

    public String getObservacoesClinicas() {
        return observacoesClinicas;
    }

    public void setObservacoesClinicas(String observacoesClinicas) {
        this.observacoesClinicas = observacoesClinicas;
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
