package com.example.Back.controller;

import java.util.List;
import com.example.Back.model.PeriodoMatricula;
import com.example.Back.model.enums.SituacaoPeriodo;
import com.example.Back.service.PeriodoMatriculaService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class PeriodoMatriculaController {

    private final PeriodoMatriculaService periodoService;

    public PeriodoMatriculaController(
            PeriodoMatriculaService periodoService) {

        this.periodoService = periodoService;
    }

    @GetMapping("/secretaria/periodos")
    public List<PeriodoMatricula> listar() {
        return periodoService.listar();
    }

    @GetMapping("/secretaria/periodos/{id}")
    public PeriodoMatricula buscarPorId(@PathVariable String id) {
        return periodoService.buscarPorId(id);
    }

    @GetMapping("/secretaria/periodos/semestre")
    public PeriodoMatricula buscarPorSemestre(
            @RequestParam String semestre) {

        return periodoService.buscarPorSemestre(semestre);
    }

    @PostMapping("/secretaria/periodos")
    @ResponseStatus(HttpStatus.CREATED)
    public PeriodoMatricula cadastrar(
            @RequestBody PeriodoMatricula periodo) {

        return periodoService.cadastrar(periodo);
    }

    @PutMapping("/secretaria/periodos/{id}")
    public PeriodoMatricula atualizar(
            @PathVariable String id,
            @RequestBody PeriodoMatricula periodo) {

        return periodoService.atualizar(id, periodo);
    }

    @PatchMapping("/secretaria/periodos/{id}/abrir")
    public PeriodoMatricula abrir(@PathVariable String id) {
        return periodoService.abrir(id);
    }

    @PatchMapping("/secretaria/periodos/{id}/encerrar")
    public PeriodoMatricula encerrar(@PathVariable String id) {
        return periodoService.encerrar(id);
    }

    @DeleteMapping("/secretaria/periodos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable String id) {
        periodoService.excluir(id);
    }

    @GetMapping("/aluno/periodos")
    public List<PeriodoMatricula> listarPeriodosAluno() {
        return periodoService.listar()
            .stream()
            .filter(periodo ->
                periodo.getSituacao() == SituacaoPeriodo.ABERTO
            )
            .toList();
    }

    @GetMapping("/professor/periodos")
    public List<PeriodoMatricula> listarPeriodosProfessor() {
        return periodoService.listar()
            .stream()
            .filter(periodo ->
                periodo.getSituacao() != SituacaoPeriodo.AGENDADO
            )
            .toList();
    }
}