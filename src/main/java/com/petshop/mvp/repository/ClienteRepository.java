package com.petshop.mvp.repository;

import com.petshop.mvp.model.Cliente;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

public interface ClienteRepository extends MongoRepository<Cliente, String> {
    Optional<Cliente> findByCpf(String cpf);

    @Query("{ $or: [ { nome: { $regex: ?0, $options: 'i' } }, { cpf: { $regex: ?0, $options: 'i' } }, { telefone: { $regex: ?0, $options: 'i' } }, { endereco: { $regex: ?0, $options: 'i' } } ] }")
    Page<Cliente> search(String term, Pageable pageable);
}
