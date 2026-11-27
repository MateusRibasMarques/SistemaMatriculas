package com.example.Back.controller;

import java.util.List;
import com.example.Back.dto.AlunoDTO;
import com.example.Back.model.Aluno;
import com.example.Back.service.AlunoService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/secretaria/alunos")
public class AlunoController {

    private final AlunoService alunoService;

    public AlunoController(AlunoService alunoService) {
        this.alunoService = alunoService;
    }

    @GetMapping
    public List<AlunoDTO> listar() {
        return alunoService.listar();
    }

    @GetMapping("/{id}")
    public AlunoDTO buscarPorId(@PathVariable String id) {
        return alunoService.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AlunoDTO cadastrar(@RequestBody Aluno aluno) {
        return alunoService.cadastrar(aluno);
    }

    @PutMapping("/{id}")
    public AlunoDTO atualizar(
            @PathVariable String id,
            @RequestBody Aluno aluno) {

        return alunoService.atualizar(id, aluno);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable String id) {
        alunoService.excluir(id);
    }
}