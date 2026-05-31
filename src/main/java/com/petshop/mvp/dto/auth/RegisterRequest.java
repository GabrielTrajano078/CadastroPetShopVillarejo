package com.petshop.mvp.dto.auth;

import com.petshop.mvp.model.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class RegisterRequest {

    @NotBlank(message = "Usuario e obrigatorio")
    private String username;

    @NotBlank(message = "Senha e obrigatoria")
    private String password;

    @NotNull(message = "Perfil e obrigatorio")
    private Role role;

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}
