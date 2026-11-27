package com.example.Back.service;

import java.util.List;
import java.util.Locale;
import java.nio.charset.StandardCharsets;
import com.example.Back.dto.UsuarioDTO;
import com.example.Back.model.Professor;
import com.example.Back.model.Usuario;
import com.example.Back.model.enums.Perfil;
import com.example.Back.repository.UsuarioRepository;
import com.example.Back.repository.DisciplinaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProfessorService {

    private final UsuarioRepository usuarioRepository;
    private final DisciplinaRepository disciplinaRepository;
    private final PasswordEncoder passwordEncoder;

    public ProfessorService(
            UsuarioRepository usuarioRepository,
            DisciplinaRepository disciplinaRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.disciplinaRepository = disciplinaRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UsuarioDTO> listar() {

        return usuarioRepository.findByPerfil(Perfil.PROFESSOR)
            .stream()
            .map(UsuarioDTO::new)
            .toList();
    }

    public UsuarioDTO buscarPorId(String id) {
        return new UsuarioDTO(buscarProfessor(id));
    }

    public UsuarioDTO cadastrar(Professor professor) {

        validar(professor, null);
        SenhaCadastro.validarExtremidades(professor.getSenha());

        if (professor.getSenha() == null
                || professor.getSenha().length() < 6
                || professor.getSenha().getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Senha invalida."
            );
        }

        professor.setId(null);
        professor.setPerfil(Perfil.PROFESSOR);

        professor.setSenha(
            passwordEncoder.encode(professor.getSenha())
        );

        return new UsuarioDTO(usuarioRepository.save(professor));
    }

    public UsuarioDTO atualizar(String id, Professor dados) {

        Professor professor = buscarProfessor(id);

        validar(dados, id);

        professor.setNome(dados.getNome());
        professor.setEmail(dados.getEmail());

        return new UsuarioDTO(usuarioRepository.save(professor));
    }

    public void excluir(String id) {

        buscarProfessor(id);

        if (disciplinaRepository.existsByProfessorId(id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Professor possui disciplinas vinculadas."
            );
        }

        usuarioRepository.deleteById(id);
    }

    private Professor buscarProfessor(String id) {

        Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Professor nao encontrado."
            ));

        if (!(usuario instanceof Professor professor)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Professor nao encontrado."
            );
        }

        return professor;
    }

    private void validar(Professor professor, String id) {

        if (professor.getNome() == null
                || professor.getNome().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o nome do professor."
            );
        }

        if (professor.getEmail() == null
                || !professor.getEmail().trim().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe um e-mail valido."
            );
        }

        professor.setNome(professor.getNome().trim());

        professor.setEmail(
            professor.getEmail().trim().toLowerCase(Locale.ROOT)
        );

        usuarioRepository.findByEmail(professor.getEmail())
            .ifPresent(usuario -> {

                if (!usuario.getId().equals(id)) {
                    throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "E-mail ja cadastrado."
                    );
                }
            });
    }
}
