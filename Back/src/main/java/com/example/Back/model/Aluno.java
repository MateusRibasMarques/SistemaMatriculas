package com.example.Back.model;

import com.example.Back.model.enums.Perfil;

public class Aluno extends Usuario {

    private String matricula;
    private String cursoId;

    public Aluno() {
        setPerfil(Perfil.ALUNO);
    }

    public String getMatricula() {
        return matricula;
    }

    public void setMatricula(String matricula) {
        this.matricula = matricula;
    }

    public String getCursoId() {
        return cursoId;
    }

    public void setCursoId(String cursoId) {
        this.cursoId = cursoId;
    }
}