package com.example.Back.dto;

import com.example.Back.model.Aluno;

public record AlunoDTO(
    String id,
    String nome,
    String email,
    String matricula,
    String cursoId
) {

    public AlunoDTO(Aluno aluno) {
        this(
            aluno.getId(),
            aluno.getNome(),
            aluno.getEmail(),
            aluno.getMatricula(),
            aluno.getCursoId()
        );
    }
}