
package com.example.Back.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import com.example.Back.model.Matricula;
import com.example.Back.model.NotificacaoCobranca;
import com.example.Back.model.enums.SituacaoMatricula;
import com.example.Back.model.enums.SituacaoCobranca;
import com.example.Back.repository.MatriculaRepository;
import com.example.Back.repository.NotificacaoCobrancaRepository;
import org.springframework.stereotype.Service;

@Service
public class NotificacaoCobrancaService {

    private final NotificacaoCobrancaRepository notificacaoRepository;
    private final MatriculaRepository matriculaRepository;

    public NotificacaoCobrancaService(
            NotificacaoCobrancaRepository notificacaoRepository,
            MatriculaRepository matriculaRepository) {

        this.notificacaoRepository = notificacaoRepository;
        this.matriculaRepository = matriculaRepository;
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
                    matricula.getSituacao() == SituacaoMatricula.CONFIRMADA
                )
                .collect(Collectors.groupingBy(Matricula::getAlunoId));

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
}
