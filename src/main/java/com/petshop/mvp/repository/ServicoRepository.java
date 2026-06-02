package com.petshop.mvp.repository;

import com.petshop.mvp.model.Servico;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

public interface ServicoRepository extends MongoRepository<Servico, String> {
    Page<Servico> findByAtivoTrue(Pageable pageable);

    List<Servico> findByAtivoTrue();

    @Query("{ ativo: true, $or: [ { nome: { $regex: ?0, $options: 'i' } }, { descricao: { $regex: ?0, $options: 'i' } } ] }")
    Page<Servico> searchAtivos(String term, Pageable pageable);
}
