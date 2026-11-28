package com.example.Back.dto;

import com.example.Back.model.enums.SituacaoDisciplina;

public record DisciplinaAlunoDTO(
    String id,
    String nome,
    String codigo,
    String professorNome,
    int creditos,
    long vagasDisponiveis,
    SituacaoDisciplina situacao
) {
}