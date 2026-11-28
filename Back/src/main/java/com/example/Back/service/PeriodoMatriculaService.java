package com.example.Back.service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import com.example.Back.model.PeriodoMatricula;
import com.example.Back.model.enums.SituacaoPeriodo;
import com.example.Back.repository.PeriodoMatriculaRepository;
import com.example.Back.repository.CurriculoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PeriodoMatriculaService {

    private final PeriodoMatriculaRepository periodoRepository;
    private final CurriculoRepository curriculoRepository;
    private final MatriculaService matriculaService;
    private final NotificacaoCobrancaService notificacaoService;

    public PeriodoMatriculaService(
            PeriodoMatriculaRepository periodoRepository,
            CurriculoRepository curriculoRepository,
            MatriculaService matriculaService,
            NotificacaoCobrancaService notificacaoService) {

        this.periodoRepository = periodoRepository;
        this.curriculoRepository = curriculoRepository;
        this.matriculaService = matriculaService;
        this.notificacaoService = notificacaoService;
    }

    public List<PeriodoMatricula> listar() {
        return periodoRepository.findAll();
    }

    public PeriodoMatricula buscarPorId(String id) {

        return periodoRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Periodo nao encontrado."
            ));
    }

    public PeriodoMatricula buscarPorSemestre(String semestre) {

        return periodoRepository.findBySemestre(semestre)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Periodo nao encontrado."
            ));
    }

    public synchronized PeriodoMatricula cadastrar(
            PeriodoMatricula periodo) {

        validar(periodo);

        if (periodoRepository.existsBySemestre(
                periodo.getSemestre())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Ja existe um periodo para este semestre."
            );
        }

        periodo.setId(null);
        periodo.setSituacao(SituacaoPeriodo.AGENDADO);

        return periodoRepository.save(periodo);
    }

    public synchronized PeriodoMatricula atualizar(
            String id,
            PeriodoMatricula dados) {

        PeriodoMatricula periodo = buscarPorId(id);

        if (periodo.getSituacao() != SituacaoPeriodo.AGENDADO) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Periodo nao pode ser alterado."
            );
        }

        validar(dados);

        if (!periodo.getSemestre().equals(dados.getSemestre())
                && periodoRepository.existsBySemestre(
                    dados.getSemestre())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Semestre ja possui periodo."
            );
        }

        periodo.setSemestre(dados.getSemestre());
        periodo.setDataInicio(dados.getDataInicio());
        periodo.setDataFim(dados.getDataFim());

        return periodoRepository.save(periodo);
    }

    public synchronized PeriodoMatricula abrir(String id) {

        PeriodoMatricula periodo = buscarPorId(id);

        if (periodo.getSituacao() != SituacaoPeriodo.AGENDADO) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Periodo nao esta agendado."
            );
        }

        LocalDate hoje =
            LocalDate.now(ZoneId.of("America/Sao_Paulo"));

        if (hoje.isBefore(periodo.getDataInicio())
                || hoje.isAfter(periodo.getDataFim())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Data fora do periodo programado."
            );
        }

        if (periodoRepository.existsBySituacao(
                SituacaoPeriodo.ABERTO)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Ja existe um periodo aberto."
            );
        }

        if (curriculoRepository
                .findBySemestre(periodo.getSemestre())
                .isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Semestre nao possui curriculos."
            );
        }

        periodo.setSituacao(SituacaoPeriodo.ABERTO);

        return periodoRepository.save(periodo);
    }

    public synchronized PeriodoMatricula encerrar(String id) {

        PeriodoMatricula encerrado;

        synchronized (matriculaService) {

            PeriodoMatricula periodo = buscarPorId(id);

            if (periodo.getSituacao() == SituacaoPeriodo.ENCERRADO) {

                encerrado = periodo;

            } else {

                if (periodo.getSituacao() != SituacaoPeriodo.ABERTO) {
                    throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Periodo nao esta aberto."
                    );
                }

                LocalDate hoje =
                    LocalDate.now(ZoneId.of("America/Sao_Paulo"));

                if (!hoje.isAfter(periodo.getDataFim())) {
                    throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "O prazo de matriculas ainda nao terminou."
                    );
                }

                matriculaService.finalizar(periodo.getSemestre());

                periodo.setSituacao(SituacaoPeriodo.ENCERRADO);

                encerrado = periodoRepository.save(periodo);
            }
        }

        notificacaoService.gerarNotificacoes(
            encerrado.getSemestre()
        );

        notificacaoService.enviarPorSemestre(
            encerrado.getSemestre()
        );

        return encerrado;
    }

    public synchronized void excluir(String id) {

        PeriodoMatricula periodo = buscarPorId(id);

        if (periodo.getSituacao() != SituacaoPeriodo.AGENDADO) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Periodo nao pode ser excluido."
            );
        }

        periodoRepository.deleteById(id);
    }

    private void validar(PeriodoMatricula periodo) {

        if (periodo.getSemestre() == null
                || !periodo.getSemestre().matches("\\d{4}/[12]")) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o semestre no formato AAAA/1 ou AAAA/2."
            );
        }

        if (periodo.getDataInicio() == null
                || periodo.getDataFim() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe as datas do periodo."
            );
        }

        if (periodo.getDataFim().isBefore(
                periodo.getDataInicio())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Data final anterior a data inicial."
            );
        }
    }
}