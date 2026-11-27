package com.example.Back.controller;

import java.util.List;
import com.example.Back.model.Curso;
import com.example.Back.service.CursoService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/secretaria/cursos")
public class CursoController {

    private final CursoService cursoService;

    public CursoController(CursoService cursoService) {
        this.cursoService = cursoService;
    }

    @GetMapping
    public List<Curso> listar() {
        return cursoService.listar();
    }

    @GetMapping("/{id}")
    public Curso buscarPorId(@PathVariable String id) {
        return cursoService.buscarPorId(id);
    }

    @GetMapping("/pesquisar")
    public List<Curso> pesquisar(@RequestParam String nome) {
        return cursoService.pesquisar(nome);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Curso cadastrar(@RequestBody Curso curso) {
        return cursoService.cadastrar(curso);
    }

    @PutMapping("/{id}")
    public Curso atualizar(
            @PathVariable String id,
            @RequestBody Curso curso) {

        return cursoService.atualizar(id, curso);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable String id) {
        cursoService.excluir(id);
    }
}