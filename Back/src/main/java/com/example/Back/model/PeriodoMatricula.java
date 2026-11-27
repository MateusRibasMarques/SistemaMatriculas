package com.example.Back.model;

import java.time.LocalDate;
import com.example.Back.model.enums.SituacaoPeriodo;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "periodos_matricula")
public class PeriodoMatricula {

    @Id
    private String id;

    private String semestre;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private SituacaoPeriodo situacao;

    public PeriodoMatricula() {
        this.situacao = SituacaoPeriodo.AGENDADO;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getSemestre() {
        return semestre;
    }

    public void setSemestre(String semestre) {
        this.semestre = semestre;
    }

    public LocalDate getDataInicio() {
        return dataInicio;
    }

    public void setDataInicio(LocalDate dataInicio) {
        this.dataInicio = dataInicio;
    }

    public LocalDate getDataFim() {
        return dataFim;
    }

    public void setDataFim(LocalDate dataFim) {
        this.dataFim = dataFim;
    }

    public SituacaoPeriodo getSituacao() {
        return situacao;
    }

    public void setSituacao(SituacaoPeriodo situacao) {
        this.situacao = situacao;
    }
}