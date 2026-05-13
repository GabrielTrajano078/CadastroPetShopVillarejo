package com.petshop.mvp.controller;

import com.petshop.mvp.model.Agendamento;
import com.petshop.mvp.model.Atendimento;
import com.petshop.mvp.model.Cliente;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.service.PetshopService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class PetshopController {

    private final PetshopService petshopService;

    public PetshopController(PetshopService petshopService) {
        this.petshopService = petshopService;
    }

    @PostMapping("/clientes")
    @ResponseStatus(HttpStatus.CREATED)
    public Cliente criarCliente(@RequestBody @Valid Cliente cliente) {
        return petshopService.criarCliente(cliente);
    }

    @GetMapping("/clientes")
    public List<Cliente> listarClientes() {
        return petshopService.listarClientes();
    }

    @DeleteMapping("/clientes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluirCliente(@PathVariable String id) {
        petshopService.excluirCliente(id);
    }

    @PostMapping("/pets")
    @ResponseStatus(HttpStatus.CREATED)
    public Pet criarPet(@RequestBody @Valid Pet pet) {
        return petshopService.criarPet(pet);
    }

    @GetMapping("/pets")
    public List<Pet> listarPets() {
        return petshopService.listarPets();
    }

    @PostMapping("/servicos")
    @ResponseStatus(HttpStatus.CREATED)
    public Servico criarServico(@RequestBody @Valid Servico servico) {
        return petshopService.criarServico(servico);
    }

    @GetMapping("/servicos")
    public List<Servico> listarServicos() {
        return petshopService.listarServicos();
    }

    @PostMapping("/agendamentos")
    @ResponseStatus(HttpStatus.CREATED)
    public Agendamento criarAgendamento(@RequestBody @Valid Agendamento agendamento) {
        return petshopService.criarAgendamento(agendamento);
    }

    @GetMapping("/agendamentos")
    public List<Agendamento> listarAgendamentos() {
        return petshopService.listarAgendamentos();
    }

    @PostMapping("/atendimentos")
    @ResponseStatus(HttpStatus.CREATED)
    public Atendimento registrarAtendimento(@RequestBody @Valid Atendimento atendimento) {
        return petshopService.registrarAtendimento(atendimento);
    }

    @GetMapping("/pets/{petId}/historico")
    public List<Atendimento> consultarHistorico(@PathVariable String petId) {
        return petshopService.consultarHistoricoPet(petId);
    }
}
