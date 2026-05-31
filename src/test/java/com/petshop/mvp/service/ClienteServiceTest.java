package com.petshop.mvp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.petshop.mvp.dto.cliente.ClienteRequest;
import com.petshop.mvp.exception.BusinessException;
import com.petshop.mvp.model.Cliente;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.AtendimentoRepository;
import com.petshop.mvp.repository.ClienteRepository;
import com.petshop.mvp.repository.PetRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ClienteServiceTest {

    @Mock
    private ClienteRepository clienteRepository;

    @Mock
    private PetRepository petRepository;

    @Mock
    private AgendamentoRepository agendamentoRepository;

    @Mock
    private AtendimentoRepository atendimentoRepository;

    @InjectMocks
    private ClienteService clienteService;

    private ClienteRequest requestValido;

    @BeforeEach
    void setUp() {
        requestValido = new ClienteRequest();
        requestValido.setNome("Maria Silva");
        requestValido.setCpf("529.982.247-25");
        requestValido.setTelefone("(11) 98765-4321");
        requestValido.setEndereco("Rua A, 100");
    }

    @Test
    void deveRejeitarCpfInvalido() {
        requestValido.setCpf("111.111.111-11");

        BusinessException ex = assertThrows(BusinessException.class, () -> clienteService.criar(requestValido));

        assertEquals("CPF invalido", ex.getMessage());
        verify(clienteRepository, never()).save(any());
    }

    @Test
    void deveRejeitarCpfDuplicado() {
        Cliente existente = new Cliente();
        existente.setId("1");
        when(clienteRepository.findByCpf("52998224725")).thenReturn(Optional.of(existente));

        BusinessException ex = assertThrows(BusinessException.class, () -> clienteService.criar(requestValido));

        assertEquals("Ja existe cliente cadastrado com este CPF", ex.getMessage());
        verify(clienteRepository, never()).save(any());
    }
}
