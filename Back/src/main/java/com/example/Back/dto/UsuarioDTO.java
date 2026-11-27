package com.example.Back.dto;

import com.example.Back.model.Usuario;
import com.example.Back.model.enums.Perfil;

public record UsuarioDTO(
    String id,
    String nome,
    String email,
    Perfil perfil
) {

    public UsuarioDTO(Usuario usuario) {
        this(
            usuario.getId(),
            usuario.getNome(),
            usuario.getEmail(),
            usuario.getPerfil()
        );
    }
}