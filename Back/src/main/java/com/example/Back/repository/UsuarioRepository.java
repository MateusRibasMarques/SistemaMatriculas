package com.example.Back.repository;

import com.example.Back.model.Usuario;
import com.example.Back.model.enums.Perfil;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
import java.util.List;

public interface UsuarioRepository extends MongoRepository<Usuario, String> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    List<Usuario> findByPerfil(Perfil perfil);

    long countByPerfil(Perfil perfil);
}