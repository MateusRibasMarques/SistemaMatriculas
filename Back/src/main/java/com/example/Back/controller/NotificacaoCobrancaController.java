package com.example.Back.controller;

import java.util.List;
import com.example.Back.model.NotificacaoCobranca;
import com.example.Back.service.NotificacaoCobrancaService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class NotificacaoCobrancaController {

    private final NotificacaoCobrancaService notificacaoService;

    public NotificacaoCobrancaController(
            NotificacaoCobrancaService notificacaoService) {

        this.notificacaoService = notificacaoService;
    }

    @GetMapping("/secretaria/cobrancas")
    public List<NotificacaoCobranca> listar() {
        return notificacaoService.listar();
    }

    @GetMapping("/secretaria/cobrancas/pendentes")
    public List<NotificacaoCobranca> listarPendentes() {
        return notificacaoService.listarPendentes();
    }

    @GetMapping("/secretaria/cobrancas/semestre")
    public List<NotificacaoCobranca> listarPorSemestre(
            @RequestParam String semestre) {

        return notificacaoService.listarPorSemestre(semestre);
    }

    @GetMapping("/secretaria/cobrancas/aluno/{alunoId}")
    public List<NotificacaoCobranca> listarPorAluno(
            @PathVariable String alunoId) {

        return notificacaoService.listarPorAluno(alunoId);
    }

    @PostMapping("/secretaria/cobrancas/{id}/enviar")
    public NotificacaoCobranca enviar(
            @PathVariable String id) {

        return notificacaoService.enviar(id);
    }

    @PostMapping("/secretaria/cobrancas/enviar-pendentes")
    public List<NotificacaoCobranca> enviarPendentes() {
        return notificacaoService.enviarPendentes();
    }

    @GetMapping("/aluno/cobrancas")
    public List<NotificacaoCobranca> listarMinhasCobrancas(
            Authentication autenticacao) {

        return notificacaoService.listarPorAluno(
            autenticacao.getName()
        );
    }
}