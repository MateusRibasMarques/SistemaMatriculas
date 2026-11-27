package com.example.Back.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import com.example.Back.dto.CadastroDTO;
import com.example.Back.dto.LoginDTO;
import com.example.Back.dto.UsuarioDTO;
import com.example.Back.model.Aluno;
import com.example.Back.model.Usuario;
import com.example.Back.model.enums.Perfil;
import com.example.Back.repository.UsuarioRepository;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AutenticacaoService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public AutenticacaoService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UsuarioDTO cadastrar(CadastroDTO dados) {

        String email = dados.email().trim().toLowerCase(Locale.ROOT);

        if (dados.perfil() != Perfil.ALUNO) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Este perfil exige cadastro administrativo."
            );
        }

        if (usuarioRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "E-mail ja cadastrado."
            );
        }

        SenhaCadastro.validarExtremidades(dados.senha());
        if (dados.senha().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Senha muito longa."
            );
        }

        Usuario usuario = new Aluno();

        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        usuario.setSenha(passwordEncoder.encode(dados.senha()));

        try {
            return new UsuarioDTO(usuarioRepository.save(usuario));
        } catch (DuplicateKeyException erro) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "E-mail ja cadastrado."
            );
        }
    }

    public UsuarioDTO login(LoginDTO dados) {

        String email = dados.email().trim().toLowerCase(Locale.ROOT);

        Usuario usuario = usuarioRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Credenciais invalidas."
            ));

        if (dados.senha().getBytes(StandardCharsets.UTF_8).length > 72
                || !passwordEncoder.matches(dados.senha(), usuario.getSenha())
                || usuario.getPerfil() != dados.perfil()) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Credenciais invalidas."
            );
        }

        return new UsuarioDTO(usuario);
    }

    public UsuarioDTO buscarUsuario(String id) {

        Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Usuario nao encontrado."
            ));

        return new UsuarioDTO(usuario);
    }
}
