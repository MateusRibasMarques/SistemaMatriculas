
package com.example.Back.service;

import java.util.List;
import java.util.HashSet;
import com.example.Back.model.Curriculo;
import com.example.Back.model.Disciplina;
import com.example.Back.model.enums.SituacaoPeriodo;
import com.example.Back.repository.CurriculoRepository;
import com.example.Back.repository.CursoRepository;
import com.example.Back.repository.DisciplinaRepository;
import com.example.Back.repository.PeriodoMatriculaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CurriculoService {

    private final CurriculoRepository curriculoRepository;
    private final CursoRepository cursoRepository;
    private final DisciplinaRepository disciplinaRepository;
    private final PeriodoMatriculaRepository periodoRepository;

    public CurriculoService(
            CurriculoRepository curriculoRepository,
            CursoRepository cursoRepository,
            DisciplinaRepository disciplinaRepository,
            PeriodoMatriculaRepository periodoRepository) {

        this.curriculoRepository = curriculoRepository;
        this.cursoRepository = cursoRepository;
        this.disciplinaRepository = disciplinaRepository;
        this.periodoRepository = periodoRepository;
    }

    public List<Curriculo> listar() {
        return curriculoRepository.findAll();
    }

    public Curriculo buscarPorId(String id) {
        return curriculoRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Curriculo nao encontrado."
            ));
    }

    public List<Curriculo> listarPorSemestre(String semestre) {
        return curriculoRepository.findBySemestre(semestre);
    }

    public Curriculo buscarPorCursoESemestre(
            String cursoId,
            String semestre) {

        return curriculoRepository
            .findByCursoIdAndSemestre(cursoId, semestre)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Curriculo nao encontrado."
            ));
    }

    public synchronized Curriculo cadastrar(Curriculo curriculo) {

        validar(curriculo);

        verificarPeriodo(curriculo.getSemestre());

        if (curriculoRepository.existsByCursoIdAndSemestre(
                curriculo.getCursoId(),
                curriculo.getSemestre())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Curriculo ja cadastrado para este semestre."
            );
        }

        curriculo.setId(null);

        return curriculoRepository.save(curriculo);
    }

    public synchronized Curriculo atualizar(
            String id,
            Curriculo dados) {

        Curriculo curriculo = buscarPorId(id);

        verificarPeriodo(curriculo.getSemestre());

        validar(dados);

        verificarPeriodo(dados.getSemestre());

        curriculoRepository.findByCursoIdAndSemestre(
            dados.getCursoId(),
            dados.getSemestre()
        ).ifPresent(existente -> {

            if (!existente.getId().equals(id)) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Curriculo ja cadastrado."
                );
            }
        });

        curriculo.setSemestre(dados.getSemestre());
        curriculo.setCursoId(dados.getCursoId());
        curriculo.setDisciplinasIds(dados.getDisciplinasIds());

        return curriculoRepository.save(curriculo);
    }

    public synchronized void excluir(String id) {

        Curriculo curriculo = buscarPorId(id);

        verificarPeriodo(curriculo.getSemestre());

        curriculoRepository.deleteById(id);
    }

    private void verificarPeriodo(String semestre) {

        periodoRepository.findBySemestre(semestre)
            .ifPresent(periodo -> {

                if (periodo.getSituacao() != SituacaoPeriodo.AGENDADO) {
                    throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "O curriculo nao pode mais ser alterado."
                    );
                }
            });
    }

    private void validar(Curriculo curriculo) {

        if (curriculo.getSemestre() == null
                || !curriculo.getSemestre().matches("\\d{4}/[12]")) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o semestre no formato AAAA/1 ou AAAA/2."
            );
        }

        if (curriculo.getCursoId() == null
                || !cursoRepository.existsById(curriculo.getCursoId())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Curso invalido."
            );
        }

        if (curriculo.getDisciplinasIds() == null
                || curriculo.getDisciplinasIds().isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe as disciplinas do curriculo."
            );
        }

        if (new HashSet<>(curriculo.getDisciplinasIds()).size()
                != curriculo.getDisciplinasIds().size()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Existem disciplinas duplicadas."
            );
        }

        for (String disciplinaId : curriculo.getDisciplinasIds()) {

            Disciplina disciplina = disciplinaRepository
                .findById(disciplinaId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Disciplina nao encontrada."
                ));

            if (!curriculo.getCursoId().equals(disciplina.getCursoId())) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Disciplina nao pertence ao curso."
                );
            }
        }
    }
}
