package com.petshop.mvp.dto.busca;

import com.petshop.mvp.dto.cliente.ClienteResponse;
import com.petshop.mvp.dto.pet.PetResponse;
import com.petshop.mvp.dto.servico.ServicoResponse;
import java.util.List;

public class BuscaGlobalResponse {

    private List<ClienteResponse> clientes;
    private List<PetResponse> pets;
    private List<ServicoResponse> servicos;

    public List<ClienteResponse> getClientes() {
        return clientes;
    }

    public void setClientes(List<ClienteResponse> clientes) {
        this.clientes = clientes;
    }

    public List<PetResponse> getPets() {
        return pets;
    }

    public void setPets(List<PetResponse> pets) {
        this.pets = pets;
    }

    public List<ServicoResponse> getServicos() {
        return servicos;
    }

    public void setServicos(List<ServicoResponse> servicos) {
        this.servicos = servicos;
    }
}
