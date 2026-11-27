package com.example.Back.repository;

import com.example.Back.model.Matricula;
import com.example.Back.model.enums.TipoMatricula;
import com.example.Back.model.enums.SituacaoMatricula;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface MatriculaRepository extends MongoRepository<Matricula, String> {

    List<Matricula> findByAlunoId(String alunoId);

    List<Matricula> findByDisciplinaId(String disciplinaId);

    List<Matricula> findBySemestre(String semestre);

    List<Matricula> findByAlunoIdAndSemestre(
        String alunoId,
        String semestre
    );

    List<Matricula> findByDisciplinaIdAndSemestreAndSituacao(
        String disciplinaId,
        String semestre,
        SituacaoMatricula situacao
    );

    List<Matricula> findByAlunoIdAndSemestreAndSituacao(
        String alunoId,
        String semestre,
        SituacaoMatricula situacao
    );

    boolean existsByAlunoIdAndDisciplinaIdAndSemestreAndSituacaoNot(
        String alunoId,
        String disciplinaId,
        String semestre,
        SituacaoMatricula situacao
    );

    long countByAlunoIdAndSemestreAndTipoAndSituacaoNot(
        String alunoId,
        String semestre,
        TipoMatricula tipo,
        SituacaoMatricula situacao
    );

    long countByDisciplinaIdAndSemestreAndSituacaoNot(
        String disciplinaId,
        String semestre,
        SituacaoMatricula situacao
    );

    long countByDisciplinaIdAndSemestreAndSituacao(
        String disciplinaId,
        String semestre,
        SituacaoMatricula situacao
    );

    long countBySemestreAndSituacao(
        String semestre,
        SituacaoMatricula situacao
    );

    boolean existsByDisciplinaId(String disciplinaId);

    boolean existsByAlunoId(String alunoId);
}