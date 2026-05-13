package com.petshop.mvp.repository;

import com.petshop.mvp.model.Atendimento;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AtendimentoRepository extends MongoRepository<Atendimento, String> {
    List<Atendimento> findByPetIdOrderByRealizadoEmDesc(String petId);

    void deleteByPetId(String petId);
}
