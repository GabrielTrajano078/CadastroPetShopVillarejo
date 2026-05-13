package com.petshop.mvp.repository;

import com.petshop.mvp.model.Pet;
import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PetRepository extends MongoRepository<Pet, String> {
    List<Pet> findByClienteId(String clienteId);
}
