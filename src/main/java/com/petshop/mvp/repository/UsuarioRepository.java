package com.petshop.mvp.repository;

import com.petshop.mvp.model.Usuario;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface UsuarioRepository extends MongoRepository<Usuario, String> {
    Optional<Usuario> findByUsername(String username);

    boolean existsByUsername(String username);
}
