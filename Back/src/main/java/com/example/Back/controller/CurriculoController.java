package com.example.Back.controller;

import java.util.List;
import com.example.Back.model.Curriculo;
import com.example.Back.service.CurriculoService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/secretaria/curriculos")
public class CurriculoController {

    private final CurriculoService curriculoService;

    public CurriculoController(CurriculoService curriculoService) {
        this.curriculoService = curriculoService;
    }

    @GetMapping
    public List<Curriculo> listar() {
        return curriculoService.listar();
    }

    @GetMapping("/{id}")
    public Curriculo buscarPorId(@PathVariable String id) {
        return curriculoService.buscarPorId(id);
    }

    @GetMapping("/semestre")
    public List<Curriculo> listarPorSemestre(
            @RequestParam String semestre) {

        return curriculoService.listarPorSemestre(semestre);
    }

    @GetMapping("/curso/{cursoId}")
    public Curriculo buscarPorCursoESemestre(
            @PathVariable String cursoId,
            @RequestParam String semestre) {

        return curriculoService.buscarPorCursoESemestre(
            cursoId,
            semestre
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Curriculo cadastrar(@RequestBody Curriculo curriculo) {
        return curriculoService.cadastrar(curriculo);
    }

    @PutMapping("/{id}")
    public Curriculo atualizar(
            @PathVariable String id,
            @RequestBody Curriculo curriculo) {

        return curriculoService.atualizar(id, curriculo);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable String id) {
        curriculoService.excluir(id);
    }
}