package com.petshop.mvp.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.petshop.mvp.dto.auth.AuthResponse;
import com.petshop.mvp.dto.auth.LoginRequest;
import com.petshop.mvp.dto.auth.RegisterRequest;
import com.petshop.mvp.exception.BusinessException;
import com.petshop.mvp.model.Role;
import com.petshop.mvp.model.Usuario;
import com.petshop.mvp.repository.UsuarioRepository;
import com.petshop.mvp.security.JwtService;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    private Usuario usuario;

    @BeforeEach
    void setUp() {
        usuario = new Usuario();
        usuario.setUsername("atendente");
        usuario.setPasswordHash("hash");
        usuario.setRole(Role.ATENDENTE);
    }

    @Test
    void deveAutenticarComCredenciaisValidas() {
        LoginRequest request = new LoginRequest();
        request.setUsername("atendente");
        request.setPassword("petshop123");

        when(usuarioRepository.findByUsername("atendente")).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("petshop123", "hash")).thenReturn(true);
        when(jwtService.generateToken("atendente", "ATENDENTE")).thenReturn("token-jwt");

        AuthResponse response = authService.login(request);

        assertNotNull(response.getToken());
        assertEquals("atendente", response.getUsername());
        assertEquals(Role.ATENDENTE, response.getRole());
    }

    @Test
    void deveRejeitarSenhaInvalida() {
        LoginRequest request = new LoginRequest();
        request.setUsername("atendente");
        request.setPassword("errada");

        when(usuarioRepository.findByUsername("atendente")).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("errada", "hash")).thenReturn(false);

        assertThrows(BusinessException.class, () -> authService.login(request));
    }

    @Test
    void deveRejeitarUsuarioDuplicadoNoRegistro() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("novo");
        request.setPassword("senha123");
        request.setRole(Role.ATENDENTE);

        when(usuarioRepository.existsByUsername("novo")).thenReturn(true);

        assertThrows(BusinessException.class, () -> authService.register(request));
        verify(usuarioRepository, never()).save(any());
    }
}
