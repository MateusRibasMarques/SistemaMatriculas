package com.example.Back.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import com.example.Back.model.enums.SituacaoCobranca;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "notificacoes_cobranca")
public class NotificacaoCobranca {

    @Id
    private String id;

    private String alunoId;
    private String semestre;
    private List<String> matriculasIds = new ArrayList<>();
    private LocalDateTime dataEnvio;
    private SituacaoCobranca situacao;

    public NotificacaoCobranca() {
        this.situacao = SituacaoCobranca.PENDENTE;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getAlunoId() {
        return alunoId;
    }

    public void setAlunoId(String alunoId) {
        this.alunoId = alunoId;
    }

    public String getSemestre() {
        return semestre;
    }

    public void setSemestre(String semestre) {
        this.semestre = semestre;
    }

    public List<String> getMatriculasIds() {
        return matriculasIds;
    }

    public void setMatriculasIds(List<String> matriculasIds) {
        this.matriculasIds = matriculasIds;
    }

    public LocalDateTime getDataEnvio() {
        return dataEnvio;
    }

    public void setDataEnvio(LocalDateTime dataEnvio) {
        this.dataEnvio = dataEnvio;
    }

    public SituacaoCobranca getSituacao() {
        return situacao;
    }

    public void setSituacao(SituacaoCobranca situacao) {
        this.situacao = situacao;
    }
}