package com.petshop.mvp.repository;

import com.petshop.mvp.model.Atendimento;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AtendimentoRepository extends MongoRepository<Atendimento, String> {
    List<Atendimento> findByPetIdOrderByRealizadoEmDesc(String petId);

    Page<Atendimento> findByPetIdOrderByRealizadoEmDesc(String petId, Pageable pageable);

    boolean existsByPetIdAndServicoIdAndRealizadoEmBetween(
        String petId,
        String servicoId,
        LocalDateTime inicio,
        LocalDateTime fim
    );

    void deleteByPetId(String petId);

    void deleteByServicoId(String servicoId);
}
