package com.example.Back.config;

import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuracao = new CorsConfiguration();

        configuracao.setAllowedOrigins(
            List.of(
                "http://localhost:5173",
                "https://sistema-matriculas-three.vercel.app",
                "https://sistema-matriculas-r69bffljh-mateusribasmarques-projects.vercel.app"
            )
        );

        configuracao.setAllowedOriginPatterns(
            List.of(
                "https://sistema-matriculas-*-mateusribasmarques-projects.vercel.app"
            )
        );

        configuracao.setAllowedMethods(
            List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuracao.setAllowedHeaders(List.of("*"));

        configuracao.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource fonte =
            new UrlBasedCorsConfigurationSource();

        fonte.registerCorsConfiguration("/**", configuracao);

        return fonte;
    }
}