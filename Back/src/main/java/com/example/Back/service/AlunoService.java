package com.example.Back.service;

import java.util.List;
import java.util.Locale;
import java.nio.charset.StandardCharsets;
import com.example.Back.dto.AlunoDTO;
import com.example.Back.model.Aluno;
import com.example.Back.model.Usuario;
import com.example.Back.model.enums.Perfil;
import com.example.Back.repository.UsuarioRepository;
import com.example.Back.repository.CursoRepository;
import com.example.Back.repository.MatriculaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AlunoService {

    private final UsuarioRepository usuarioRepository;
    private final CursoRepository cursoRepository;
    private final MatriculaRepository matriculaRepository;
    private final PasswordEncoder passwordEncoder;

    public AlunoService(
            UsuarioRepository usuarioRepository,
            CursoRepository cursoRepository,
            MatriculaRepository matriculaRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.cursoRepository = cursoRepository;
        this.matriculaRepository = matriculaRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<AlunoDTO> listar() {

        return usuarioRepository.findByPerfil(Perfil.ALUNO)
            .stream()
            .filter(Aluno.class::isInstance)
            .map(Aluno.class::cast)
            .map(AlunoDTO::new)
            .toList();
    }

    public AlunoDTO buscarPorId(String id) {

        return new AlunoDTO(buscarAluno(id));
    }

    public AlunoDTO cadastrar(Aluno aluno) {

        validar(aluno, null);
        SenhaCadastro.validarExtremidades(aluno.getSenha());

        if (aluno.getSenha() == null
                || aluno.getSenha().isBlank()
                || aluno.getSenha().length() < 6
                || aluno.getSenha().getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Senha invalida."
            );
        }

        aluno.setId(null);
        aluno.setPerfil(Perfil.ALUNO);

        aluno.setSenha(
            passwordEncoder.encode(aluno.getSenha())
        );

        Aluno salvo = usuarioRepository.save(aluno);

        return new AlunoDTO(salvo);
    }

    public AlunoDTO atualizar(String id, Aluno dados) {

        Aluno aluno = buscarAluno(id);

        validar(dados, id);

        aluno.setNome(dados.getNome());
        aluno.setEmail(dados.getEmail());
        aluno.setMatricula(dados.getMatricula());
        aluno.setCursoId(dados.getCursoId());

        Aluno salvo = usuarioRepository.save(aluno);

        return new AlunoDTO(salvo);
    }

    public void excluir(String id) {

        buscarAluno(id);

        if (matriculaRepository.existsByAlunoId(id)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Aluno possui matriculas vinculadas."
            );
        }

        usuarioRepository.deleteById(id);
    }

    private Aluno buscarAluno(String id) {

        Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Aluno nao encontrado."
            ));

        if (!(usuario instanceof Aluno aluno)) {

            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Aluno nao encontrado."
            );
        }

        return aluno;
    }

    private void validar(Aluno aluno, String id) {

        if (aluno.getNome() == null
                || aluno.getNome().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o nome do aluno."
            );
        }

        if (aluno.getEmail() == null
                || !aluno.getEmail().trim().matches(
                    "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
                )) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe um e-mail valido."
            );
        }

        if (aluno.getMatricula() == null
                || aluno.getMatricula().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe a matricula do aluno."
            );
        }

        if (aluno.getCursoId() == null
                || aluno.getCursoId().isBlank()
                || !cursoRepository.existsById(aluno.getCursoId())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Curso invalido."
            );
        }

        aluno.setNome(aluno.getNome().trim());

        aluno.setEmail(
            aluno.getEmail().trim().toLowerCase(Locale.ROOT)
        );

        aluno.setMatricula(
            aluno.getMatricula().trim()
        );

        usuarioRepository.findByEmail(aluno.getEmail())
            .ifPresent(usuario -> {

                if (!usuario.getId().equals(id)) {

                    throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "E-mail ja cadastrado."
                    );
                }
            });

        boolean matriculaDuplicada = usuarioRepository
            .findByPerfil(Perfil.ALUNO)
            .stream()
            .filter(Aluno.class::isInstance)
            .map(Aluno.class::cast)
            .anyMatch(outro ->
                aluno.getMatricula().equals(outro.getMatricula())
                && !outro.getId().equals(id)
            );

        if (matriculaDuplicada) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Matricula ja cadastrada."
            );
        }
    }
}
