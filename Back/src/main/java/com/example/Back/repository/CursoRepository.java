package com.example.Back.repository;

import com.example.Back.model.Curso;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface CursoRepository extends MongoRepository<Curso, String> {

    boolean existsByNomeIgnoreCase(String nome);

    List<Curso> findByNomeContainingIgnoreCase(String nome);
}