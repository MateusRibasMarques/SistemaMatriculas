package com.example.Back.dto;

import com.example.Back.model.enums.TipoMatricula;
import com.example.Back.model.enums.SituacaoMatricula;

public record MatriculaAlunoDTO(
    String id,
    String disciplinaId,
    String disciplinaNome,
    String semestre,
    int creditos,
    TipoMatricula tipo,
    SituacaoMatricula situacao
) {
}