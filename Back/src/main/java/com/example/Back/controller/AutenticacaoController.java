package com.example.Back.controller;

import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import com.example.Back.dto.CadastroDTO;
import com.example.Back.dto.LoginDTO;
import com.example.Back.dto.UsuarioDTO;
import com.example.Back.service.AutenticacaoService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AutenticacaoController {

    private final AutenticacaoService autenticacaoService;
    private final HttpSessionSecurityContextRepository securityContextRepository;

    public AutenticacaoController(
            AutenticacaoService autenticacaoService,
            HttpSessionSecurityContextRepository securityContextRepository) {

        this.autenticacaoService = autenticacaoService;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioDTO cadastrar(@Valid @RequestBody CadastroDTO dados) {
        return autenticacaoService.cadastrar(dados);
    }

    @PostMapping("/login")
    public UsuarioDTO login(
            @Valid @RequestBody LoginDTO dados,
            HttpServletRequest request,
            HttpServletResponse response) {

        UsuarioDTO usuario = autenticacaoService.login(dados);

        if (request.getSession(false) != null) {
            request.changeSessionId();
        }

        Authentication autenticacao =
            UsernamePasswordAuthenticationToken.authenticated(
                usuario.id(),
                null,
                List.of(
                    new SimpleGrantedAuthority(
                        "ROLE_" + usuario.perfil().name()
                    )
                )
            );

        SecurityContext contexto =
            SecurityContextHolder.createEmptyContext();

        contexto.setAuthentication(autenticacao);

        SecurityContextHolder.setContext(contexto);

        securityContextRepository.saveContext(
            contexto,
            request,
            response
        );

        CookieCsrfTokenRepository.withHttpOnlyFalse()
            .saveToken(null, request, response);

        return usuario;
    }

    @GetMapping("/me")
    public UsuarioDTO buscarUsuario(Authentication autenticacao) {
        return autenticacaoService.buscarUsuario(
            autenticacao.getName()
        );
    }

    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken token) {
        return token;
    }
}