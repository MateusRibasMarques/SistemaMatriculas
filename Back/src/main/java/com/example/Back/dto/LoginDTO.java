package com.example.Back.dto;

import com.example.Back.model.enums.Perfil;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record LoginDTO(
    @NotBlank @Email String email,
    @NotBlank String senha,
    @NotNull Perfil perfil
) {
}