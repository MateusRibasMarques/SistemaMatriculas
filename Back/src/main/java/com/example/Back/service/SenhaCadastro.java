package com.example.Back.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

final class SenhaCadastro {

    private SenhaCadastro() {
    }

    static void validarExtremidades(String senha) {
        if (senha != null && (senha.startsWith(" ") || senha.startsWith("\t")
                || senha.endsWith(" ") || senha.endsWith("\t"))) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "A senha não pode começar ou terminar com espaços ou tabulações."
            );
        }
    }
}
