package com.example.Back.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.net.http.HttpClient;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.example.Back.model.Matricula;
import com.example.Back.model.NotificacaoCobranca;
import com.example.Back.model.enums.SituacaoMatricula;
import com.example.Back.model.enums.SituacaoCobranca;
import com.example.Back.repository.MatriculaRepository;
import com.example.Back.repository.NotificacaoCobrancaRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NotificacaoCobrancaService {

    private final NotificacaoCobrancaRepository notificacaoRepository;
    private final MatriculaRepository matriculaRepository;
    private final RestClient cliente;
    private final String urlCobranca;

    public NotificacaoCobrancaService(
            NotificacaoCobrancaRepository notificacaoRepository,
            MatriculaRepository matriculaRepository,
            @Value("${cobranca.api.url}") String urlCobranca) {

        this.notificacaoRepository = notificacaoRepository;
        this.matriculaRepository = matriculaRepository;
        this.urlCobranca = urlCobranca;

        HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

        JdkClientHttpRequestFactory factory =
            new JdkClientHttpRequestFactory(httpClient);

        factory.setReadTimeout(Duration.ofSeconds(5));

        this.cliente = RestClient.builder()
            .requestFactory(factory)
            .build();
    }

    public List<NotificacaoCobranca> listar() {
        return notificacaoRepository.findAll();
    }

    public List<NotificacaoCobranca> listarPorAluno(String alunoId) {
        return notificacaoRepository.findByAlunoId(alunoId);
    }

    public List<NotificacaoCobranca> listarPorSemestre(String semestre) {
        return notificacaoRepository.findBySemestre(semestre);
    }

    public List<NotificacaoCobranca> listarPendentes() {
        return notificacaoRepository.findBySituacao(
            SituacaoCobranca.PENDENTE
        );
    }

    public synchronized void gerarNotificacoes(String semestre) {

        Map<String, List<Matricula>> matriculasPorAluno =
            matriculaRepository.findBySemestre(semestre)
                .stream()
                .filter(matricula ->
                    matricula.getSituacao() ==
                        SituacaoMatricula.CONFIRMADA
                )
                .collect(
                    Collectors.groupingBy(Matricula::getAlunoId)
                );

        for (Map.Entry<String, List<Matricula>> registro
                : matriculasPorAluno.entrySet()) {

            String alunoId = registro.getKey();

            if (!notificacaoRepository
                    .findByAlunoIdAndSemestre(alunoId, semestre)
                    .isEmpty()) {
                continue;
            }

            NotificacaoCobranca notificacao =
                new NotificacaoCobranca();

            notificacao.setAlunoId(alunoId);
            notificacao.setSemestre(semestre);

            notificacao.setMatriculasIds(
                registro.getValue()
                    .stream()
                    .map(Matricula::getId)
                    .toList()
            );

            notificacao.setSituacao(SituacaoCobranca.PENDENTE);

            notificacaoRepository.save(notificacao);
        }
    }

    public synchronized NotificacaoCobranca enviar(String id) {

        NotificacaoCobranca notificacao =
            notificacaoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Notificacao nao encontrada."
                ));

        if (notificacao.getSituacao() == SituacaoCobranca.ENVIADA) {
            return notificacao;
        }

        List<Matricula> matriculas =
            matriculaRepository.findByAlunoIdAndSemestreAndSituacao(
                notificacao.getAlunoId(),
                notificacao.getSemestre(),
                SituacaoMatricula.CONFIRMADA
            );

        List<String> disciplinasIds = matriculas.stream()
            .map(Matricula::getDisciplinaId)
            .distinct()
            .toList();

        if (disciplinasIds.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Aluno nao possui matriculas confirmadas."
            );
        }

        Map<String, Object> dados = Map.of(
            "notificacaoId", notificacao.getId(),
            "alunoId", notificacao.getAlunoId(),
            "semestre", notificacao.getSemestre(),
            "matriculasIds", notificacao.getMatriculasIds(),
            "disciplinasIds", disciplinasIds
        );

        try {

            var resposta = cliente.post()
                .uri(urlCobranca)
                .contentType(MediaType.APPLICATION_JSON)
                .header("Idempotency-Key", notificacao.getId())
                .body(dados)
                .retrieve()
                .toBodilessEntity();

            if (!resposta.getStatusCode().is2xxSuccessful()) {
                notificacao.setSituacao(SituacaoCobranca.FALHA);
                notificacao.setDataEnvio(null);
            } else {
                notificacao.setSituacao(SituacaoCobranca.ENVIADA);

                notificacao.setDataEnvio(
                    LocalDateTime.now(
                        ZoneId.of("America/Sao_Paulo")
                    )
                );
            }

        } catch (RestClientException erro) {

            notificacao.setSituacao(SituacaoCobranca.FALHA);
            notificacao.setDataEnvio(null);
        }

        return notificacaoRepository.save(notificacao);
    }

    public synchronized List<NotificacaoCobranca> enviarPendentes() {

        List<NotificacaoCobranca> notificacoes =
            new ArrayList<>(notificacaoRepository.findBySituacao(
                SituacaoCobranca.PENDENTE
            ));

        notificacoes.addAll(
            notificacaoRepository.findBySituacao(
                SituacaoCobranca.FALHA
            )
        );

        List<NotificacaoCobranca> resultados = new ArrayList<>();

        for (NotificacaoCobranca notificacao : notificacoes) {
            resultados.add(enviar(notificacao.getId()));
        }

        return resultados;
    }

    public synchronized void enviarPorSemestre(String semestre) {

        for (NotificacaoCobranca notificacao
                : listarPorSemestre(semestre)) {

            if (notificacao.getSituacao() != SituacaoCobranca.ENVIADA) {
                enviar(notificacao.getId());
            }
        }
    }
}