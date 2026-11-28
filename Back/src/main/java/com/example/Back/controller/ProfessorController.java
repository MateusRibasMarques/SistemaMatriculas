package com.example.Back.controller;

import java.util.List;
import com.example.Back.dto.UsuarioDTO;
import com.example.Back.dto.AlunoProfessorDTO;
import com.example.Back.dto.DisciplinaProfessorDTO;
import com.example.Back.model.Professor;
import com.example.Back.service.ProfessorService;
import com.example.Back.service.MatriculaService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ProfessorController {

    private final ProfessorService professorService;
    private final MatriculaService matriculaService;

    public ProfessorController(
            ProfessorService professorService,
            MatriculaService matriculaService) {

        this.professorService = professorService;
        this.matriculaService = matriculaService;
    }

    @GetMapping("/secretaria/professores")
    public List<UsuarioDTO> listar() {
        return professorService.listar();
    }

    @GetMapping("/secretaria/professores/{id}")
    public UsuarioDTO buscarPorId(@PathVariable String id) {
        return professorService.buscarPorId(id);
    }

    @PostMapping("/secretaria/professores")
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioDTO cadastrar(@RequestBody Professor professor) {
        return professorService.cadastrar(professor);
    }

    @PutMapping("/secretaria/professores/{id}")
    public UsuarioDTO atualizar(
            @PathVariable String id,
            @RequestBody Professor professor) {

        return professorService.atualizar(id, professor);
    }

    @DeleteMapping("/secretaria/professores/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable String id) {
        professorService.excluir(id);
    }

    @GetMapping("/professor/disciplinas")
    public List<DisciplinaProfessorDTO> listarDisciplinas(
            Authentication autenticacao,
            @RequestParam String semestre) {

        return matriculaService.listarDisciplinasPainelProfessor(
            autenticacao.getName(),
            semestre
        );
    }

    @GetMapping("/professor/disciplinas/{disciplinaId}/alunos")
    public List<AlunoProfessorDTO> listarAlunos(
            Authentication autenticacao,
            @PathVariable String disciplinaId,
            @RequestParam String semestre) {

        return matriculaService.listarAlunosPainelProfessor(
            autenticacao.getName(),
            disciplinaId,
            semestre
        );
    }
}