package com.petshop.mvp.repository;

import com.petshop.mvp.model.Pacote;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

public interface PacoteRepository extends MongoRepository<Pacote, String> {

    Page<Pacote> findByAtivoTrue(Pageable pageable);

    @Query("{ ativo: true, $or: [ { nome: { $regex: ?0, $options: 'i' } }, { descricao: { $regex: ?0, $options: 'i' } } ] }")
    Page<Pacote> searchAtivos(String term, Pageable pageable);
}
