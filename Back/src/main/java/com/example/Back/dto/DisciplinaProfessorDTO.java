package com.example.Back.dto;

import com.example.Back.model.enums.SituacaoDisciplina;

public record DisciplinaProfessorDTO(
    String id,
    String nome,
    String codigo,
    String cursoNome,
    int creditos,
    long matriculados,
    SituacaoDisciplina situacao
) {
}