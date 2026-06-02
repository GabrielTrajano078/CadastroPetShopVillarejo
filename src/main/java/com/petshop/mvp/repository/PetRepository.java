package com.petshop.mvp.repository;

import com.petshop.mvp.model.Pet;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

public interface PetRepository extends MongoRepository<Pet, String> {
    List<Pet> findByClienteId(String clienteId);

    long countByClienteId(String clienteId);

    @Query("{ $or: [ { nome: { $regex: ?0, $options: 'i' } }, { especie: { $regex: ?0, $options: 'i' } }, { raca: { $regex: ?0, $options: 'i' } } ] }")
    Page<Pet> search(String term, Pageable pageable);
}
