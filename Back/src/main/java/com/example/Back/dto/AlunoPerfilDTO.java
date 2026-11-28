
package com.example.Back.dto;

public record AlunoPerfilDTO(
    String id,
    String nome,
    String email,
    String matricula,
    String cursoId,
    String cursoNome
) {
}