package com.example.Back.model;

import com.example.Back.model.enums.SituacaoDisciplina;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "disciplinas")
public class Disciplina {

    @Id
    private String id;

    private String nome;
    private String codigo;
    private int creditos;
    private String cursoId;
    private String professorId;
    private SituacaoDisciplina situacao;

    public Disciplina() {
        this.situacao = SituacaoDisciplina.EM_OFERTA;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public int getCreditos() {
        return creditos;
    }

    public void setCreditos(int creditos) {
        this.creditos = creditos;
    }

    public String getCursoId() {
        return cursoId;
    }

    public void setCursoId(String cursoId) {
        this.cursoId = cursoId;
    }

    public String getProfessorId() {
        return professorId;
    }

    public void setProfessorId(String professorId) {
        this.professorId = professorId;
    }

    public SituacaoDisciplina getSituacao() {
        return situacao;
    }

    public void setSituacao(SituacaoDisciplina situacao) {
        this.situacao = situacao;
    }
}