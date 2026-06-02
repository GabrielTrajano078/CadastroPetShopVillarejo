package com.petshop.mvp.service;

import com.petshop.mvp.dto.auth.AuthResponse;
import com.petshop.mvp.dto.auth.ChangePasswordRequest;
import com.petshop.mvp.dto.auth.LoginRequest;
import com.petshop.mvp.dto.auth.RegisterRequest;
import com.petshop.mvp.exception.BusinessException;
import com.petshop.mvp.model.Usuario;
import com.petshop.mvp.repository.UsuarioRepository;
import com.petshop.mvp.security.JwtService;
import java.time.LocalDateTime;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
        UsuarioRepository usuarioRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new BusinessException("Usuario ou senha invalidos"));

        if (!passwordEncoder.matches(request.getPassword(), usuario.getPasswordHash())) {
            throw new BusinessException("Usuario ou senha invalidos");
        }

        String token = jwtService.generateToken(usuario.getUsername(), usuario.getRole().name());
        return new AuthResponse(token, usuario.getUsername(), usuario.getRole());
    }

    public AuthResponse register(RegisterRequest request) {
        if (usuarioRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Usuario ja cadastrado");
        }

        Usuario usuario = new Usuario();
        usuario.setUsername(request.getUsername());
        usuario.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        usuario.setRole(request.getRole());
        usuario.setCreatedAt(LocalDateTime.now());
        usuarioRepository.save(usuario);

        String token = jwtService.generateToken(usuario.getUsername(), usuario.getRole().name());
        return new AuthResponse(token, usuario.getUsername(), usuario.getRole());
    }

    public void alterarSenha(ChangePasswordRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Usuario usuario = usuarioRepository.findByUsername(username)
            .orElseThrow(() -> new BusinessException("Usuario nao encontrado"));

        if (!passwordEncoder.matches(request.getSenhaAtual(), usuario.getPasswordHash())) {
            throw new BusinessException("Senha atual incorreta");
        }

        usuario.setPasswordHash(passwordEncoder.encode(request.getNovaSenha()));
        usuarioRepository.save(usuario);
    }
}
