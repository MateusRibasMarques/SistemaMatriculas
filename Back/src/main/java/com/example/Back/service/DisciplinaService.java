package com.example.Back.service;

import java.util.List;
import java.util.Locale;
import java.util.Objects;
import com.example.Back.model.Disciplina;
import com.example.Back.model.Usuario;
import com.example.Back.model.enums.Perfil;
import com.example.Back.model.enums.SituacaoDisciplina;
import com.example.Back.repository.DisciplinaRepository;
import com.example.Back.repository.CursoRepository;
import com.example.Back.repository.UsuarioRepository;
import com.example.Back.repository.MatriculaRepository;
import com.example.Back.repository.CurriculoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DisciplinaService {

    private final DisciplinaRepository disciplinaRepository;
    private final CursoRepository cursoRepository;
    private final UsuarioRepository usuarioRepository;
    private final MatriculaRepository matriculaRepository;
    private final CurriculoRepository curriculoRepository;

    public DisciplinaService(
            DisciplinaRepository disciplinaRepository,
            CursoRepository cursoRepository,
            UsuarioRepository usuarioRepository,
            MatriculaRepository matriculaRepository,
            CurriculoRepository curriculoRepository) {

        this.disciplinaRepository = disciplinaRepository;
        this.cursoRepository = cursoRepository;
        this.usuarioRepository = usuarioRepository;
        this.matriculaRepository = matriculaRepository;
        this.curriculoRepository = curriculoRepository;
    }

    public List<Disciplina> listar() {
        return disciplinaRepository.findAll();
    }

    public Disciplina buscarPorId(String id) {

        return disciplinaRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Disciplina nao encontrada."
            ));
    }

    public List<Disciplina> pesquisar(String nome) {
        return disciplinaRepository.findByNomeContainingIgnoreCase(nome);
    }

    public List<Disciplina> listarPorCurso(String cursoId) {
        return disciplinaRepository.findByCursoId(cursoId);
    }

    public List<Disciplina> listarPorProfessor(String professorId) {
        return disciplinaRepository.findByProfessorId(professorId);
    }

    public Disciplina cadastrar(Disciplina disciplina) {

        validar(disciplina);

        if (disciplinaRepository.existsByCodigo(disciplina.getCodigo())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Codigo de disciplina ja cadastrado."
            );
        }

        disciplina.setId(null);
        disciplina.setSituacao(SituacaoDisciplina.EM_OFERTA);

        return disciplinaRepository.save(disciplina);
    }

    public Disciplina atualizar(String id, Disciplina dados) {

        Disciplina disciplina = buscarPorId(id);

        validar(dados);

        if (!Objects.equals(disciplina.getCodigo(), dados.getCodigo())
                && disciplinaRepository.existsByCodigo(dados.getCodigo())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Codigo de disciplina ja cadastrado."
            );
        }

        if (!Objects.equals(disciplina.getCursoId(), dados.getCursoId())
                && (matriculaRepository.existsByDisciplinaId(id)
                || curriculoRepository.existsByDisciplinasIdsContaining(id))) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Disciplina possui registros vinculados."
            );
        }

        disciplina.setNome(dados.getNome());
        disciplina.setCodigo(dados.getCodigo());
        disciplina.setCreditos(dados.getCreditos());
        disciplina.setCursoId(dados.getCursoId());
        disciplina.setProfessorId(dados.getProfessorId());

        return disciplinaRepository.save(disciplina);
    }

    public void excluir(String id) {

        buscarPorId(id);

        if (matriculaRepository.existsByDisciplinaId(id)
                || curriculoRepository.existsByDisciplinasIdsContaining(id)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Disciplina possui registros vinculados."
            );
        }

        disciplinaRepository.deleteById(id);
    }

    private void validar(Disciplina disciplina) {

        if (disciplina.getNome() == null
                || disciplina.getNome().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o nome da disciplina."
            );
        }

        if (disciplina.getCodigo() == null
                || disciplina.getCodigo().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o codigo da disciplina."
            );
        }

        if (disciplina.getCreditos() <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Quantidade de creditos invalida."
            );
        }

        if (disciplina.getCursoId() == null
                || !cursoRepository.existsById(disciplina.getCursoId())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Curso invalido."
            );
        }

        if (disciplina.getProfessorId() == null
                || disciplina.getProfessorId().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o professor."
            );
        }

        Usuario professor = usuarioRepository
            .findById(disciplina.getProfessorId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Professor nao encontrado."
            ));

        if (professor.getPerfil() != Perfil.PROFESSOR) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Professor invalido."
            );
        }

        disciplina.setNome(disciplina.getNome().trim());

        disciplina.setCodigo(
            disciplina.getCodigo().trim().toUpperCase(Locale.ROOT)
        );
    }
}