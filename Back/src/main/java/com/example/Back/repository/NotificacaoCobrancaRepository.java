package com.example.Back.repository;

import com.example.Back.model.NotificacaoCobranca;
import com.example.Back.model.enums.SituacaoCobranca;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface NotificacaoCobrancaRepository extends MongoRepository<NotificacaoCobranca, String> {

    List<NotificacaoCobranca> findByAlunoId(String alunoId);

    List<NotificacaoCobranca> findBySemestre(String semestre);

    List<NotificacaoCobranca> findBySituacao(SituacaoCobranca situacao);

    List<NotificacaoCobranca> findByAlunoIdAndSemestre(
        String alunoId,
        String semestre
    );

    long countBySituacao(SituacaoCobranca situacao);
}