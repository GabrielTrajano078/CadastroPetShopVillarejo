package com.petshop.mvp.repository;

import com.petshop.mvp.model.Agendamento;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AgendamentoRepository extends MongoRepository<Agendamento, String> {
    boolean existsByPetIdAndDataHora(String petId, LocalDateTime dataHora);

    boolean existsByPetIdAndDataHoraAndIdNot(String petId, LocalDateTime dataHora, String id);

    boolean existsByProfissionalAndDataHora(String profissional, LocalDateTime dataHora);

    boolean existsByProfissionalAndDataHoraAndIdNot(String profissional, LocalDateTime dataHora, String id);

    List<Agendamento> findByDataHoraBetweenOrderByDataHoraAsc(LocalDateTime inicio, LocalDateTime fim);

    List<Agendamento> findByPetId(String petId);

    void deleteByPetId(String petId);

    void deleteByServicoId(String servicoId);
}
