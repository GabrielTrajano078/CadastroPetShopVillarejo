package com.petshop.mvp.dto.pet;

import com.petshop.mvp.model.Pet;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class PetRequest {

    @NotBlank(message = "Nome do pet e obrigatorio")
    private String nome;

    @NotBlank(message = "Especie e obrigatoria")
    private String especie;

    @NotBlank(message = "Raca e obrigatoria")
    private String raca;

    @Min(value = 0, message = "Idade nao pode ser negativa")
    private int idade;

    @NotNull(message = "Cliente responsavel e obrigatorio")
    private String clienteId;

    private String fotoUrl;
    private String observacoesClinicas;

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

    public Pet toEntity() {
        Pet pet = new Pet();
        pet.setNome(nome);
        pet.setEspecie(especie);
        pet.setRaca(raca);
        pet.setIdade(idade);
        pet.setClienteId(clienteId);
        pet.setFotoUrl(fotoUrl);
        pet.setObservacoesClinicas(observacoesClinicas);
        return pet;
    }

    public String getObservacoesClinicas() {
        return observacoesClinicas;
    }

    public void setObservacoesClinicas(String observacoesClinicas) {
        this.observacoesClinicas = observacoesClinicas;
    }
}
