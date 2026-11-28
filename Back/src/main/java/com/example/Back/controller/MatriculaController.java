package com.example.Back.controller;

import java.util.List;

import com.example.Back.dto.AlunoPerfilDTO;
import com.example.Back.dto.DisciplinaAlunoDTO;
import com.example.Back.dto.MatriculaAlunoDTO;
import com.example.Back.model.Matricula;
import com.example.Back.service.MatriculaService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class MatriculaController {

    private final MatriculaService matriculaService;

    public MatriculaController(MatriculaService matriculaService) {
        this.matriculaService = matriculaService;
    }

    @GetMapping("/aluno/perfil")
    public AlunoPerfilDTO buscarPerfil(
            Authentication autenticacao) {

        return matriculaService.buscarPerfilAluno(
            autenticacao.getName()
        );
    }

    @GetMapping("/aluno/matriculas")
    public List<MatriculaAlunoDTO> listarPorAluno(
            Authentication autenticacao) {

        return matriculaService.listarMatriculasAluno(
            autenticacao.getName()
        );
    }

    @GetMapping("/aluno/matriculas/semestre")
    public List<MatriculaAlunoDTO> listarPorAlunoESemestre(
            Authentication autenticacao,
            @RequestParam String semestre) {

        return matriculaService.listarMatriculasAlunoSemestre(
            autenticacao.getName(),
            semestre
        );
    }

    @GetMapping("/aluno/disciplinas")
    public List<DisciplinaAlunoDTO> listarDisponiveis(
            Authentication autenticacao,
            @RequestParam String semestre) {

        return matriculaService.listarDisciplinasAluno(
            autenticacao.getName(),
            semestre
        );
    }

    @PostMapping("/aluno/matriculas")
    @ResponseStatus(HttpStatus.CREATED)
    public MatriculaAlunoDTO cadastrar(
            Authentication autenticacao,
            @RequestBody Matricula matricula) {

        Matricula cadastrada = matriculaService.cadastrar(
            autenticacao.getName(),
            matricula
        );

        return matriculaService.converterMatricula(cadastrada);
    }

    @DeleteMapping("/aluno/matriculas/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancelar(
            Authentication autenticacao,
            @PathVariable String id) {

        matriculaService.cancelar(
            autenticacao.getName(),
            id
        );
    }

    @GetMapping("/secretaria/matriculas")
    public List<Matricula> listarTodas() {
        return matriculaService.listar();
    }

    @GetMapping("/secretaria/matriculas/semestre")
    public List<Matricula> listarPorSemestre(
            @RequestParam String semestre) {

        return matriculaService.listarPorSemestre(semestre);
    }

    @GetMapping("/secretaria/matriculas/aluno/{alunoId}")
    public List<Matricula> listarPorAlunoSecretaria(
            @PathVariable String alunoId) {

        return matriculaService.listarPorAluno(alunoId);
    }
}