package com.example.Back.controller;

import java.util.List;
import com.example.Back.model.Disciplina;
import com.example.Back.service.DisciplinaService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/secretaria/disciplinas")
public class DisciplinaController {

    private final DisciplinaService disciplinaService;

    public DisciplinaController(DisciplinaService disciplinaService) {
        this.disciplinaService = disciplinaService;
    }

    @GetMapping
    public List<Disciplina> listar() {
        return disciplinaService.listar();
    }

    @GetMapping("/{id}")
    public Disciplina buscarPorId(@PathVariable String id) {
        return disciplinaService.buscarPorId(id);
    }

    @GetMapping("/pesquisar")
    public List<Disciplina> pesquisar(@RequestParam String nome) {
        return disciplinaService.pesquisar(nome);
    }

    @GetMapping("/curso/{cursoId}")
    public List<Disciplina> listarPorCurso(
            @PathVariable String cursoId) {

        return disciplinaService.listarPorCurso(cursoId);
    }

    @GetMapping("/professor/{professorId}")
    public List<Disciplina> listarPorProfessor(
            @PathVariable String professorId) {

        return disciplinaService.listarPorProfessor(professorId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Disciplina cadastrar(@RequestBody Disciplina disciplina) {
        return disciplinaService.cadastrar(disciplina);
    }

    @PutMapping("/{id}")
    public Disciplina atualizar(
            @PathVariable String id,
            @RequestBody Disciplina disciplina) {

        return disciplinaService.atualizar(id, disciplina);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable String id) {
        disciplinaService.excluir(id);
    }
}