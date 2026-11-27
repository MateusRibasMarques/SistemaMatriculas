package com.example.Back.repository;

import com.example.Back.model.PeriodoMatricula;
import com.example.Back.model.enums.SituacaoPeriodo;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
import java.util.List;

public interface PeriodoMatriculaRepository extends MongoRepository<PeriodoMatricula, String> {

    Optional<PeriodoMatricula> findBySemestre(String semestre);

    List<PeriodoMatricula> findBySituacao(SituacaoPeriodo situacao);

    boolean existsBySemestre(String semestre);

    boolean existsBySituacao(SituacaoPeriodo situacao);
}