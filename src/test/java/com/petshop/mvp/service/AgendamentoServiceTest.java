package com.petshop.mvp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.petshop.mvp.dto.agendamento.AgendamentoRequest;
import com.petshop.mvp.exception.BusinessException;
import com.petshop.mvp.model.Pet;
import com.petshop.mvp.model.Servico;
import com.petshop.mvp.repository.AgendamentoRepository;
import com.petshop.mvp.repository.AtendimentoRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AgendamentoServiceTest {

    @Mock
    private AgendamentoRepository agendamentoRepository;

    @Mock
    private AtendimentoRepository atendimentoRepository;

    @Mock
    private PetService petService;

    @Mock
    private ServicoService servicoService;

    @InjectMocks
    private AgendamentoService agendamentoService;

    private AgendamentoRequest request;

    @BeforeEach
    void setUp() {
        request = new AgendamentoRequest();
        request.setPetId("pet-1");
        request.setServicoId("servico-1");
        request.setDataHora(LocalDateTime.now().plusDays(1));
        request.setProfissional("Ana");
    }

    @Test
    void deveRejeitarConflitoDeHorarioParaMesmoPet() {
        Pet pet = new Pet();
        pet.setId("pet-1");
        Servico servico = new Servico();
        servico.setId("servico-1");
        servico.setAtivo(true);
        servico.setPreco(BigDecimal.TEN);

        when(petService.buscarPorId("pet-1")).thenReturn(pet);
        when(servicoService.buscarPorId("servico-1")).thenReturn(servico);
        when(agendamentoRepository.existsByPetIdAndDataHora("pet-1", request.getDataHora())).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class, () -> agendamentoService.criar(request));

        assertEquals("Horario indisponivel para este pet, escolha outro horario", ex.getMessage());
        verify(agendamentoRepository, never()).save(any());
    }

    @Test
    void deveRejeitarConflitoDeHorarioParaMesmoProfissional() {
        Pet pet = new Pet();
        pet.setId("pet-1");
        Servico servico = new Servico();
        servico.setId("servico-1");
        servico.setAtivo(true);
        servico.setPreco(BigDecimal.TEN);

        when(petService.buscarPorId("pet-1")).thenReturn(pet);
        when(servicoService.buscarPorId("servico-1")).thenReturn(servico);
        when(agendamentoRepository.existsByPetIdAndDataHora("pet-1", request.getDataHora())).thenReturn(false);
        when(agendamentoRepository.existsByProfissionalAndDataHora("Ana", request.getDataHora())).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class, () -> agendamentoService.criar(request));

        assertEquals("Profissional indisponivel neste horario", ex.getMessage());
        verify(agendamentoRepository, never()).save(any());
    }
}
