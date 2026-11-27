package com.example.Back.config;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import com.example.Back.model.Secretaria;
import com.example.Back.model.enums.Perfil;
import com.example.Back.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class InicializacaoConfig {

    @Bean
    public CommandLineRunner inicializarSecretaria(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            @Value("${SECRETARIA_EMAIL:}") String email,
            @Value("${SECRETARIA_SENHA:}") String senha) {

        return args -> {

            if (usuarioRepository.countByPerfil(Perfil.SECRETARIA) > 0) {
                return;
            }

            if (email.isBlank() || senha.isBlank()) {
                return;
            }

            if (senha.length() < 12
                    || senha.getBytes(StandardCharsets.UTF_8).length > 72) {

                throw new IllegalArgumentException(
                    "Senha administrativa invalida."
                );
            }

            String emailNormalizado =
                email.trim().toLowerCase(Locale.ROOT);

            if (usuarioRepository.existsByEmail(emailNormalizado)) {
                throw new IllegalStateException(
                    "E-mail administrativo ja cadastrado."
                );
            }

            Secretaria secretaria = new Secretaria();

            secretaria.setNome("Secretaria");
            secretaria.setEmail(emailNormalizado);
            secretaria.setSenha(passwordEncoder.encode(senha));

            usuarioRepository.save(secretaria);
        };
    }
}