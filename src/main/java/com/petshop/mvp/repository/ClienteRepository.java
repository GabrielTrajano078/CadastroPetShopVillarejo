package com.petshop.mvp.repository;

import com.petshop.mvp.model.Cliente;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ClienteRepository extends MongoRepository<Cliente, String> {
    Optional<Cliente> findByCpf(String cpf);
}
