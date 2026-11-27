package com.example.Back.repository;

import com.example.Back.model.Curriculo;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface CurriculoRepository extends MongoRepository<Curriculo, String> {

    List<Curriculo> findBySemestre(String semestre);

    List<Curriculo> findByCursoId(String cursoId);

    Optional<Curriculo> findByCursoIdAndSemestre(
        String cursoId,
        String semestre
    );

    boolean existsByCursoIdAndSemestre(
        String cursoId,
        String semestre
    );

    boolean existsByDisciplinasIdsContaining(String disciplinaId);
}