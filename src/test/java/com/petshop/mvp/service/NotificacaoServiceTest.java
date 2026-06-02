package com.petshop.mvp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import com.petshop.mvp.model.Agendamento;
import com.petshop.mvp.model.Cliente;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.ClienteRepository;
import com.petshop.mvp.repository.PetRepository;
import com.petshop.mvp.repository.ServicoRepository;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class NotificacaoServiceTest {

    @Mock
    private AgendamentoRepository agendamentoRepository;

    @Mock
    private PetRepository petRepository;

    @Mock
    private ClienteRepository clienteRepository;

    @Mock
    private ServicoRepository servicoRepository;

    @InjectMocks
    private NotificacaoService notificacaoService;

    @Test
    void deveGerarLinkWhatsApp() {
        Agendamento agendamento = new Agendamento();
        agendamento.setId("ag-1");
        agendamento.setPetId("pet-1");
        agendamento.setServicoId("serv-1");
        agendamento.setDataHora(LocalDateTime.of(2026, 6, 1, 14, 30));

        Pet pet = new Pet();
        pet.setId("pet-1");
        pet.setNome("Rex");
        pet.setClienteId("cli-1");

        Cliente cliente = new Cliente();
        cliente.setId("cli-1");
        cliente.setNome("Maria");
        cliente.setTelefone("85999998888");

        Servico servico = new Servico();
        servico.setId("serv-1");
        servico.setNome("Banho");

        when(agendamentoRepository.findById("ag-1")).thenReturn(Optional.of(agendamento));
        when(petRepository.findById("pet-1")).thenReturn(Optional.of(pet));
        when(clienteRepository.findById("cli-1")).thenReturn(Optional.of(cliente));
        when(servicoRepository.findById("serv-1")).thenReturn(Optional.of(servico));

        Map<String, String> result = notificacaoService.enviarLembrete("ag-1");

        assertEquals("LINK_GERADO", result.get("status"));
        assertTrue(result.get("whatsappLink").startsWith("https://wa.me/"));
    }
}
