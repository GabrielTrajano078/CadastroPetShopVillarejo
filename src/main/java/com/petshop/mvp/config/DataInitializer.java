package com.petshop.mvp.config;

import com.petshop.mvp.model.Role;
import com.petshop.mvp.model.Usuario;
import com.petshop.mvp.repository.UsuarioRepository;
import java.time.LocalDateTime;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() == 0) {
            Usuario usuario = new Usuario();
            usuario.setUsername("atendente");
            usuario.setPasswordHash(passwordEncoder.encode("petshop123"));
            usuario.setRole(Role.ATENDENTE);
            usuario.setCreatedAt(LocalDateTime.now());
            usuarioRepository.save(usuario);
        }
    }
}
