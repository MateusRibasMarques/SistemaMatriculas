package com.example.Back.repository;

import com.example.Back.model.Disciplina;
import com.example.Back.model.enums.SituacaoDisciplina;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface DisciplinaRepository extends MongoRepository<Disciplina, String> {

    List<Disciplina> findByCursoId(String cursoId);

    List<Disciplina> findByProfessorId(String professorId);

    List<Disciplina> findBySituacao(SituacaoDisciplina situacao);

    List<Disciplina> findByNomeContainingIgnoreCase(String nome);

    boolean existsByCodigo(String codigo);

    boolean existsByCursoId(String cursoId);

    boolean existsByProfessorId(String professorId);

    long countBySituacao(SituacaoDisciplina situacao);
}