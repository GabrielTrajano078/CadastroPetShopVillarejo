package com.petshop.mvp.repository;

import com.petshop.mvp.model.Servico;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ServicoRepository extends MongoRepository<Servico, String> {
}
