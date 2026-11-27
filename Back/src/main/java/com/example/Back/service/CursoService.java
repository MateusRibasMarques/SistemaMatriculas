
package com.example.Back.service;

import java.util.List;
import com.example.Back.model.Curso;
import com.example.Back.model.Aluno;
import com.example.Back.model.enums.Perfil;
import com.example.Back.repository.CursoRepository;
import com.example.Back.repository.DisciplinaRepository;
import com.example.Back.repository.CurriculoRepository;
import com.example.Back.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CursoService {

    private final CursoRepository cursoRepository;
    private final DisciplinaRepository disciplinaRepository;
    private final CurriculoRepository curriculoRepository;
    private final UsuarioRepository usuarioRepository;

    public CursoService(
            CursoRepository cursoRepository,
            DisciplinaRepository disciplinaRepository,
            CurriculoRepository curriculoRepository,
            UsuarioRepository usuarioRepository) {

        this.cursoRepository = cursoRepository;
        this.disciplinaRepository = disciplinaRepository;
        this.curriculoRepository = curriculoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<Curso> listar() {
        return cursoRepository.findAll();
    }

    public Curso buscarPorId(String id) {
        return cursoRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Curso nao encontrado."
            ));
    }

    public List<Curso> pesquisar(String nome) {
        return cursoRepository.findByNomeContainingIgnoreCase(nome);
    }

    public Curso cadastrar(Curso curso) {

        validar(curso);

        if (cursoRepository.existsByNomeIgnoreCase(curso.getNome())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Curso ja cadastrado."
            );
        }

        curso.setId(null);

        return cursoRepository.save(curso);
    }

    public Curso atualizar(String id, Curso dados) {

        validar(dados);

        Curso curso = buscarPorId(id);

        if (!curso.getNome().equalsIgnoreCase(dados.getNome())
                && cursoRepository.existsByNomeIgnoreCase(dados.getNome())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Curso ja cadastrado."
            );
        }

        curso.setNome(dados.getNome());
        curso.setCreditos(dados.getCreditos());

        return cursoRepository.save(curso);
    }

    public void excluir(String id) {

        buscarPorId(id);

        boolean possuiAlunos = usuarioRepository
            .findByPerfil(Perfil.ALUNO)
            .stream()
            .anyMatch(usuario ->
                usuario instanceof Aluno aluno
                && id.equals(aluno.getCursoId())
            );

        if (disciplinaRepository.existsByCursoId(id)
                || !curriculoRepository.findByCursoId(id).isEmpty()
                || possuiAlunos) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "O curso possui registros vinculados."
            );
        }

        cursoRepository.deleteById(id);
    }

    private void validar(Curso curso) {

        if (curso.getNome() == null || curso.getNome().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o nome do curso."
            );
        }

        if (curso.getCreditos() <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "A quantidade de creditos deve ser positiva."
            );
        }

        curso.setNome(curso.getNome().trim());
    }
}
