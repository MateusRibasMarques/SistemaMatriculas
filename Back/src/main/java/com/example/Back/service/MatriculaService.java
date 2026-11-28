package com.example.Back.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

import com.example.Back.dto.AlunoDTO;
import com.example.Back.dto.AlunoPerfilDTO;
import com.example.Back.dto.AlunoProfessorDTO;
import com.example.Back.dto.DisciplinaProfessorDTO;
import com.example.Back.dto.DisciplinaAlunoDTO;
import com.example.Back.dto.MatriculaAlunoDTO;
import com.example.Back.model.Aluno;
import com.example.Back.model.Curriculo;
import com.example.Back.model.Disciplina;
import com.example.Back.model.Matricula;
import com.example.Back.model.PeriodoMatricula;
import com.example.Back.model.Usuario;
import com.example.Back.model.enums.Perfil;
import com.example.Back.model.enums.SituacaoDisciplina;
import com.example.Back.model.enums.SituacaoMatricula;
import com.example.Back.model.enums.SituacaoPeriodo;
import com.example.Back.model.enums.TipoMatricula;
import com.example.Back.repository.CursoRepository;
import com.example.Back.repository.CurriculoRepository;
import com.example.Back.repository.DisciplinaRepository;
import com.example.Back.repository.MatriculaRepository;
import com.example.Back.repository.PeriodoMatriculaRepository;
import com.example.Back.repository.UsuarioRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MatriculaService {

    private final MatriculaRepository matriculaRepository;
    private final UsuarioRepository usuarioRepository;
    private final DisciplinaRepository disciplinaRepository;
    private final CurriculoRepository curriculoRepository;
    private final PeriodoMatriculaRepository periodoRepository;
    private final CursoRepository cursoRepository;

    public MatriculaService(
            MatriculaRepository matriculaRepository,
            UsuarioRepository usuarioRepository,
            DisciplinaRepository disciplinaRepository,
            CurriculoRepository curriculoRepository,
            PeriodoMatriculaRepository periodoRepository,
            CursoRepository cursoRepository) {

        this.matriculaRepository = matriculaRepository;
        this.usuarioRepository = usuarioRepository;
        this.disciplinaRepository = disciplinaRepository;
        this.curriculoRepository = curriculoRepository;
        this.periodoRepository = periodoRepository;
        this.cursoRepository = cursoRepository;
    }

    public AlunoPerfilDTO buscarPerfilAluno(String alunoId) {

        Aluno aluno = buscarAluno(alunoId);

        String cursoNome = aluno.getCursoId() == null
            ? "Curso nao vinculado"
            : cursoRepository.findById(aluno.getCursoId())
                .map(curso -> curso.getNome())
                .orElse("Curso nao encontrado");

        return new AlunoPerfilDTO(
            aluno.getId(),
            aluno.getNome(),
            aluno.getEmail(),
            aluno.getMatricula(),
            aluno.getCursoId(),
            cursoNome
        );
    }

    public List<DisciplinaAlunoDTO> listarDisciplinasAluno(
            String alunoId,
            String semestre) {

        return listarDisponiveis(alunoId, semestre)
            .stream()
            .map(disciplina ->
                converterDisciplina(disciplina, semestre)
            )
            .toList();
    }

    private DisciplinaAlunoDTO converterDisciplina(
            Disciplina disciplina,
            String semestre) {

        String professorNome = disciplina.getProfessorId() == null
            ? "Nao definido"
            : usuarioRepository
                .findById(disciplina.getProfessorId())
                .map(Usuario::getNome)
                .orElse("Nao definido");

        long ocupadas = matriculaRepository
            .findByDisciplinaIdAndSemestreAndSituacao(
                disciplina.getId(),
                semestre,
                SituacaoMatricula.PENDENTE
            )
            .stream()
            .filter(matricula ->
                matricula.getTipo() == TipoMatricula.OBRIGATORIA
            )
            .count();

        ocupadas += matriculaRepository
            .findByDisciplinaIdAndSemestreAndSituacao(
                disciplina.getId(),
                semestre,
                SituacaoMatricula.CONFIRMADA
            )
            .size();

        return new DisciplinaAlunoDTO(
            disciplina.getId(),
            disciplina.getNome(),
            disciplina.getCodigo(),
            professorNome,
            disciplina.getCreditos(),
            Math.max(0, 60 - ocupadas),
            disciplina.getSituacao()
        );
    }

    public List<MatriculaAlunoDTO> listarMatriculasAluno(
            String alunoId) {

        return listarPorAluno(alunoId)
            .stream()
            .map(this::converterMatricula)
            .toList();
    }

    public List<MatriculaAlunoDTO> listarMatriculasAlunoSemestre(
            String alunoId,
            String semestre) {

        return listarPorAlunoESemestre(alunoId, semestre)
            .stream()
            .map(this::converterMatricula)
            .toList();
    }

    public MatriculaAlunoDTO converterMatricula(
            Matricula matricula) {

        Disciplina disciplina = disciplinaRepository
            .findById(matricula.getDisciplinaId())
            .orElse(null);

        return new MatriculaAlunoDTO(
            matricula.getId(),
            matricula.getDisciplinaId(),
            disciplina == null
                ? "Disciplina nao encontrada"
                : disciplina.getNome(),
            matricula.getSemestre(),
            disciplina == null
                ? 0
                : disciplina.getCreditos(),
            matricula.getTipo(),
            matricula.getSituacao()
        );
    }

    public List<Matricula> listar() {
        return matriculaRepository.findAll();
    }

    public List<Matricula> listarPorAluno(String alunoId) {
        return matriculaRepository.findByAlunoId(alunoId);
    }

    public List<Matricula> listarPorSemestre(String semestre) {
        return matriculaRepository.findBySemestre(semestre);
    }

    public List<Matricula> listarPorAlunoESemestre(
            String alunoId,
            String semestre) {

        return matriculaRepository
            .findByAlunoIdAndSemestre(alunoId, semestre);
    }

    public List<Disciplina> listarDisponiveis(
            String alunoId,
            String semestre) {

        Aluno aluno = buscarAluno(alunoId);

        Curriculo curriculo = buscarCurriculo(aluno, semestre);

        List<Disciplina> disciplinas = new ArrayList<>();

        disciplinaRepository
            .findAllById(curriculo.getDisciplinasIds())
            .forEach(disciplinas::add);

        return disciplinas;
    }

    public synchronized Matricula cadastrar(
            String alunoId,
            Matricula dados) {

        verificarPeriodo(dados.getSemestre());

        Aluno aluno = buscarAluno(alunoId);

        Curriculo curriculo =
            buscarCurriculo(aluno, dados.getSemestre());

        if (dados.getTipo() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o tipo de matricula."
            );
        }

        if (dados.getDisciplinaId() == null
                || !curriculo.getDisciplinasIds()
                    .contains(dados.getDisciplinaId())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Disciplina nao pertence ao curriculo."
            );
        }

        boolean duplicada = matriculaRepository
            .existsByAlunoIdAndDisciplinaIdAndSemestreAndSituacaoNot(
                alunoId,
                dados.getDisciplinaId(),
                dados.getSemestre(),
                SituacaoMatricula.CANCELADA
            );

        if (duplicada) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Disciplina ja selecionada."
            );
        }

        long quantidade = matriculaRepository
            .countByAlunoIdAndSemestreAndTipoAndSituacaoNot(
                alunoId,
                dados.getSemestre(),
                dados.getTipo(),
                SituacaoMatricula.CANCELADA
            );

        int limite =
            dados.getTipo() == TipoMatricula.OBRIGATORIA ? 4 : 2;

        if (quantidade >= limite) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Limite de escolhas atingido."
            );
        }

        if (dados.getTipo() == TipoMatricula.OBRIGATORIA) {

            long prioritarias = matriculaRepository
                .findByDisciplinaIdAndSemestreAndSituacao(
                    dados.getDisciplinaId(),
                    dados.getSemestre(),
                    SituacaoMatricula.PENDENTE
                )
                .stream()
                .filter(matricula ->
                    matricula.getTipo() == TipoMatricula.OBRIGATORIA
                )
                .count();

            if (prioritarias >= 60) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Disciplina sem vagas prioritarias."
                );
            }
        }

        Matricula matricula = new Matricula();

        matricula.setAlunoId(alunoId);
        matricula.setDisciplinaId(dados.getDisciplinaId());
        matricula.setSemestre(dados.getSemestre());
        matricula.setTipo(dados.getTipo());
        matricula.setSituacao(SituacaoMatricula.PENDENTE);

        matricula.setDataMatricula(
            LocalDateTime.now(ZoneId.of("America/Sao_Paulo"))
        );

        return matriculaRepository.save(matricula);
    }

    public synchronized void cancelar(
            String alunoId,
            String matriculaId) {

        Matricula matricula = matriculaRepository
            .findById(matriculaId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Matricula nao encontrada."
            ));

        if (!matricula.getAlunoId().equals(alunoId)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Matricula pertence a outro aluno."
            );
        }

        verificarPeriodo(matricula.getSemestre());

        matricula.setSituacao(SituacaoMatricula.CANCELADA);

        matriculaRepository.save(matricula);
    }

    public List<Disciplina> listarDisciplinasProfessor(
            String professorId,
            String semestre) {

        Set<String> disciplinasOfertadas = new HashSet<>();

        curriculoRepository.findBySemestre(semestre)
            .forEach(curriculo ->
                disciplinasOfertadas.addAll(
                    curriculo.getDisciplinasIds()
                )
            );

        return disciplinaRepository
            .findByProfessorId(professorId)
            .stream()
            .filter(disciplina ->
                disciplinasOfertadas.contains(disciplina.getId())
            )
            .toList();
    }

    public List<AlunoDTO> listarAlunosProfessor(
            String professorId,
            String disciplinaId,
            String semestre) {

        Disciplina disciplina = disciplinaRepository
            .findById(disciplinaId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Disciplina nao encontrada."
            ));

        if (!Objects.equals(
                professorId, disciplina.getProfessorId())) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Disciplina pertence a outro professor."
            );
        }

        return matriculaRepository
            .findByDisciplinaIdAndSemestreAndSituacao(
                disciplinaId,
                semestre,
                SituacaoMatricula.CONFIRMADA
            )
            .stream()
            .map(matricula ->
                new AlunoDTO(buscarAluno(matricula.getAlunoId()))
            )
            .toList();
    }

    public List<DisciplinaProfessorDTO> listarDisciplinasPainelProfessor(
            String professorId,
            String semestre) {

        PeriodoMatricula periodo = periodoRepository
            .findBySemestre(semestre)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Periodo nao encontrado."
            ));

        return listarDisciplinasProfessor(professorId, semestre)
            .stream()
            .map(disciplina -> {

                long matriculados = matriculaRepository
                    .findByDisciplinaIdAndSemestreAndSituacao(
                        disciplina.getId(),
                        semestre,
                        SituacaoMatricula.CONFIRMADA
                    )
                    .size();

                SituacaoDisciplina situacao =
                    periodo.getSituacao() == SituacaoPeriodo.ENCERRADO
                        ? (matriculados >= 3
                            ? SituacaoDisciplina.ATIVA
                            : SituacaoDisciplina.CANCELADA)
                        : SituacaoDisciplina.EM_OFERTA;

                return new DisciplinaProfessorDTO(
                    disciplina.getId(),
                    disciplina.getNome(),
                    disciplina.getCodigo(),
                    buscarNomeCurso(disciplina.getCursoId()),
                    disciplina.getCreditos(),
                    matriculados,
                    situacao
                );
            })
            .toList();
    }

    public List<AlunoProfessorDTO> listarAlunosPainelProfessor(
            String professorId,
            String disciplinaId,
            String semestre) {

        return listarAlunosProfessor(
                professorId,
                disciplinaId,
                semestre
            )
            .stream()
            .map(aluno -> new AlunoProfessorDTO(
                aluno.id(),
                aluno.nome(),
                aluno.matricula(),
                aluno.email(),
                buscarNomeCurso(aluno.cursoId())
            ))
            .toList();
    }

    private String buscarNomeCurso(String cursoId) {

        return cursoId == null
            ? "Curso nao vinculado"
            : cursoRepository.findById(cursoId)
                .map(curso -> curso.getNome())
                .orElse("Curso nao encontrado");
    }

    public synchronized void finalizar(String semestre) {

        PeriodoMatricula periodo = periodoRepository
            .findBySemestre(semestre)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Periodo nao encontrado."
            ));

        if (periodo.getSituacao() != SituacaoPeriodo.ABERTO) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Periodo nao esta aberto."
            );
        }

        List<Matricula> escolhas = matriculaRepository
            .findBySemestre(semestre)
            .stream()
            .filter(matricula ->
                matricula.getSituacao() != SituacaoMatricula.CANCELADA
            )
            .sorted(
                Comparator.comparing(Matricula::getDataMatricula)
                    .thenComparing(Matricula::getId)
            )
            .toList();

        Set<String> ofertadas = new HashSet<>();

        curriculoRepository.findBySemestre(semestre)
            .forEach(curriculo ->
                ofertadas.addAll(curriculo.getDisciplinasIds())
            );

        Set<String> ativas = new HashSet<>(ofertadas);

        Set<String> selecionadas = new HashSet<>();

        while (true) {

            selecionadas.clear();

            Map<String, Integer> vagas = new HashMap<>();
            Map<String, Integer> escolhasAluno = new HashMap<>();

            for (TipoMatricula tipo : List.of(
                    TipoMatricula.OBRIGATORIA,
                    TipoMatricula.OPTATIVA)) {

                for (Matricula matricula : escolhas) {

                    String disciplinaId = matricula.getDisciplinaId();
                    String alunoId = matricula.getAlunoId();

                    if (matricula.getTipo() != tipo
                            || !ativas.contains(disciplinaId)) {
                        continue;
                    }

                    if (vagas.getOrDefault(disciplinaId, 0) >= 60
                            || escolhasAluno.getOrDefault(alunoId, 0) >= 4) {
                        continue;
                    }

                    selecionadas.add(matricula.getId());

                    vagas.merge(disciplinaId, 1, Integer::sum);
                    escolhasAluno.merge(alunoId, 1, Integer::sum);
                }
            }

            String cancelar = ativas.stream()
                .filter(id ->
                    vagas.getOrDefault(id, 0) > 0
                    && vagas.getOrDefault(id, 0) < 3
                )
                .sorted(
                    Comparator
                        .comparingInt((String id) ->
                            vagas.getOrDefault(id, 0)
                        )
                        .thenComparing(Comparator.naturalOrder())
                )
                .findFirst()
                .orElse(null);

            if (cancelar == null) {

                ativas.removeIf(id ->
                    vagas.getOrDefault(id, 0) == 0
                );

                break;
            }

            ativas.remove(cancelar);
        }

        for (Matricula matricula : escolhas) {

            if (selecionadas.contains(matricula.getId())) {
                matricula.setSituacao(SituacaoMatricula.CONFIRMADA);
            } else {
                matricula.setSituacao(SituacaoMatricula.CANCELADA);
            }
        }

        matriculaRepository.saveAll(escolhas);

        for (Disciplina disciplina
                : disciplinaRepository.findAllById(ofertadas)) {

            disciplina.setSituacao(
                ativas.contains(disciplina.getId())
                    ? SituacaoDisciplina.ATIVA
                    : SituacaoDisciplina.CANCELADA
            );

            disciplinaRepository.save(disciplina);
        }
    }

    private Aluno buscarAluno(String alunoId) {

        Usuario usuario = usuarioRepository.findById(alunoId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Aluno nao encontrado."
            ));

        if (!(usuario instanceof Aluno aluno)
                || usuario.getPerfil() != Perfil.ALUNO) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Usuario nao e um aluno."
            );
        }

        return aluno;
    }

    private Curriculo buscarCurriculo(
            Aluno aluno,
            String semestre) {

        if (aluno.getCursoId() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Aluno ainda nao possui curso vinculado."
            );
        }

        return curriculoRepository
            .findByCursoIdAndSemestre(
                aluno.getCursoId(),
                semestre
            )
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Curriculo nao encontrado."
            ));
    }

    private void verificarPeriodo(String semestre) {

        if (semestre == null || semestre.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o semestre."
            );
        }

        PeriodoMatricula periodo = periodoRepository
            .findBySemestre(semestre)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Periodo de matriculas nao encontrado."
            ));

        LocalDate hoje =
            LocalDate.now(ZoneId.of("America/Sao_Paulo"));

        if (periodo.getSituacao() != SituacaoPeriodo.ABERTO
                || hoje.isBefore(periodo.getDataInicio())
                || hoje.isAfter(periodo.getDataFim())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Periodo de matriculas indisponivel."
            );
        }
    }
}