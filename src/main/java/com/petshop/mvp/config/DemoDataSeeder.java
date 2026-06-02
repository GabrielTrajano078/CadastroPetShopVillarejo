package com.petshop.mvp.config;

import com.petshop.mvp.model.Agendamento;
import com.petshop.mvp.model.Cliente;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.model.StatusAgendamento;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.ClienteRepository;
import com.petshop.mvp.repository.PetRepository;
import com.petshop.mvp.repository.ServicoRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(2)
public class DemoDataSeeder implements CommandLineRunner {

    @Value("${petshop.demo.seed:false}")
    private boolean seedEnabled;

    private final ClienteRepository clienteRepository;
    private final PetRepository petRepository;
    private final ServicoRepository servicoRepository;
    private final AgendamentoRepository agendamentoRepository;

    public DemoDataSeeder(
        ClienteRepository clienteRepository,
        PetRepository petRepository,
        ServicoRepository servicoRepository,
        AgendamentoRepository agendamentoRepository
    ) {
        this.clienteRepository = clienteRepository;
        this.petRepository = petRepository;
        this.servicoRepository = servicoRepository;
        this.agendamentoRepository = agendamentoRepository;
    }

    @Override
    public void run(String... args) {
        if (!seedEnabled || clienteRepository.count() > 2) {
            return;
        }

        Cliente maria = salvarCliente("Maria Silva", "52998224725", "11987654321", "Rua das Flores, 120");
        Cliente joao = salvarCliente("Joao Santos", "39053344705", "11976543210", "Av. Central, 45");

        Pet rex = salvarPet("Rex", "Cachorro", "Golden", 4, maria.getId(), "Alergia a shampoo forte");
        Pet mimi = salvarPet("Mimi", "Gato", "Persa", 2, maria.getId(), null);
        salvarPet("Thor", "Cachorro", "Poodle", 3, joao.getId(), "Medo de secador");

        Servico banho = salvarServico("Banho", "Banho completo com shampoo neutro", new BigDecimal("55.00"));
        Servico tosa = salvarServico("Tosa", "Tosa higienica", new BigDecimal("70.00"));

        LocalDateTime amanha = LocalDateTime.now().plusDays(1).withHour(10).withMinute(0).withSecond(0).withNano(0);
        salvarAgendamento(rex.getId(), banho.getId(), amanha, "Ana", StatusAgendamento.AGENDADO);
        salvarAgendamento(mimi.getId(), tosa.getId(), amanha.plusHours(2), "Carlos", StatusAgendamento.AGENDADO);
    }

    private Cliente salvarCliente(String nome, String cpf, String tel, String end) {
        Cliente c = new Cliente();
        c.setNome(nome);
        c.setCpf(cpf);
        c.setTelefone(tel);
        c.setEndereco(end);
        return clienteRepository.save(c);
    }

    private Pet salvarPet(String nome, String esp, String raca, int idade, String clienteId, String obs) {
        Pet p = new Pet();
        p.setNome(nome);
        p.setEspecie(esp);
        p.setRaca(raca);
        p.setIdade(idade);
        p.setClienteId(clienteId);
        p.setObservacoesClinicas(obs);
        return petRepository.save(p);
    }

    private Servico salvarServico(String nome, String desc, BigDecimal preco) {
        Servico s = new Servico();
        s.setNome(nome);
        s.setDescricao(desc);
        s.setPreco(preco);
        s.setAtivo(true);
        return servicoRepository.save(s);
    }

    private void salvarAgendamento(
        String petId,
        String servicoId,
        LocalDateTime dataHora,
        String profissional,
        StatusAgendamento status
    ) {
        Agendamento a = new Agendamento();
        a.setPetId(petId);
        a.setServicoId(servicoId);
        a.setDataHora(dataHora);
        a.setProfissional(profissional);
        a.setStatus(status);
        agendamentoRepository.save(a);
    }
}
