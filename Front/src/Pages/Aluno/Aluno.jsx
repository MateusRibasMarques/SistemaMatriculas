import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/auth";
import styles from "./Aluno.module.css";

export default function Aluno() {
  const { logout } = useAuth();
  const ir = useNavigate();

  const [pagina, setPagina] = useState("inicio");
  const [pesquisa, setPesquisa] = useState("");
  const [perfil, setPerfil] = useState(null);
  const [periodos, setPeriodos] = useState([]);
  const [semestre, setSemestre] = useState("");
  const [disciplinas, setDisciplinas] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const hoje = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  const periodo = periodos.find(
    (item) => item.semestre === semestre
  );

  const periodoAberto =
    periodo?.situacao === "ABERTO" &&
    hoje >= periodo.dataInicio &&
    hoje <= periodo.dataFim;

  const semestres = [
    ...new Set([
      ...periodos.map((item) => item.semestre),
      ...matriculas.map((item) => item.semestre)
    ])
  ].sort().reverse();

  const matriculasSemestre = matriculas.filter(
    (item) => item.semestre === semestre
  );

  const matriculasAtivas = matriculasSemestre.filter(
    (item) => item.situacao !== "CANCELADA"
  );

  const obrigatorias = matriculasAtivas.filter(
    (item) => item.tipo === "OBRIGATORIA"
  ).length;

  const optativas = matriculasAtivas.filter(
    (item) => item.tipo === "OPTATIVA"
  ).length;

  const total = obrigatorias + optativas;

  const creditos = matriculasAtivas.reduce(
    (soma, item) => soma + item.creditos,
    0
  );

  const disciplinasFiltradas = periodoAberto
    ? disciplinas.filter(
        (item) =>
          `${item.nome} ${item.codigo} ${item.professorNome}`
            .toLowerCase()
            .includes(pesquisa.toLowerCase())
      )
    : [];

  const situacaoAcademica = matriculasAtivas.some(
    (item) => item.situacao === "PENDENTE"
  )
    ? "Pendente"
    : matriculasAtivas.some(
        (item) => item.situacao === "CONFIRMADA"
      )
    ? "Confirmada"
    : matriculasSemestre.length > 0
    ? "Cancelada"
    : "Não realizada";

  function formatarSituacao(situacao) {
    const situacoes = {
      EM_OFERTA: "Em oferta",
      ATIVA: "Ativa",
      CANCELADA: "Cancelada",
      PENDENTE: "Pendente",
      CONFIRMADA: "Confirmada"
    };

    return situacoes[situacao] || situacao;
  }

  function formatarTipo(tipo) {
    return tipo === "OBRIGATORIA"
      ? "Obrigatória"
      : "Optativa";
  }

  function formatarData(data) {
    if (!data) return "";

    const [ano, mes, dia] = data.split("-");

    return `${dia}/${mes}/${ano}`;
  }

  function navegar(destino) {
    setPagina(destino);
    setPesquisa("");
    setMensagem("");
    setErro("");
  }

  async function atualizarDados() {
    const dadosMatriculas = await api("/aluno/matriculas");

    setMatriculas(dadosMatriculas);

    if (semestre && periodoAberto && perfil?.cursoId) {
      const dadosDisciplinas = await api(
        `/aluno/disciplinas?semestre=${encodeURIComponent(semestre)}`
      );

      setDisciplinas(dadosDisciplinas);
    }
  }

  useEffect(() => {
    let ativo = true;

    Promise.all([
      api("/aluno/perfil"),
      api("/aluno/periodos"),
      api("/aluno/matriculas")
    ])
      .then(([dadosPerfil, dadosPeriodos, dadosMatriculas]) => {
        if (!ativo) return;

        setPerfil(dadosPerfil);
        setPeriodos(dadosPeriodos);
        setMatriculas(dadosMatriculas);

        const semestreInicial =
          dadosPeriodos.find(
            (item) => item.situacao === "ABERTO"
          )?.semestre ||
          dadosMatriculas
            .map((item) => item.semestre)
            .sort()
            .reverse()[0] ||
          "";

        setSemestre(semestreInicial);
      })
      .catch((error) => {
        if (ativo) {
          setErro(
            error.message ||
              "Não foi possível carregar os dados."
          );
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    let ativo = true;

    if (!semestre || !perfil?.cursoId || !periodoAberto) {
      return;
    }

    api(
      `/aluno/disciplinas?semestre=${encodeURIComponent(semestre)}`
    )
      .then((dados) => {
        if (ativo) {
          setDisciplinas(dados);
        }
      })
      .catch((error) => {
        if (ativo) {
          setErro(
            error.message ||
              "Não foi possível carregar as disciplinas."
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [semestre, perfil?.cursoId, periodoAberto]);

  async function realizarMatricula(disciplinaId, tipo) {
    if (processando || !periodoAberto) return;

    setProcessando(true);
    setErro("");
    setMensagem("");

    try {
      await api("/aluno/matriculas", {
        method: "POST",
        body: JSON.stringify({
          disciplinaId,
          semestre,
          tipo
        })
      });

      await atualizarDados();

      setMensagem("Disciplina selecionada com sucesso.");
    } catch (error) {
      setErro(
        error.message ||
          "Não foi possível realizar a matrícula."
      );
    } finally {
      setProcessando(false);
    }
  }

  async function cancelarMatricula(id) {
    if (processando || !periodoAberto) return;

    if (!window.confirm("Deseja cancelar esta matrícula?")) {
      return;
    }

    setProcessando(true);
    setErro("");
    setMensagem("");

    try {
      await api(`/aluno/matriculas/${id}`, {
        method: "DELETE"
      });

      await atualizarDados();

      setMensagem("Matrícula cancelada com sucesso.");
    } catch (error) {
      setErro(
        error.message ||
          "Não foi possível cancelar a matrícula."
      );
    } finally {
      setProcessando(false);
    }
  }

  async function sair() {
    try {
      await logout();
      ir("/login", { replace: true });
    } catch (error) {
      setErro(error.message || "Não foi possível sair.");
    }
  }

  return (
    <div className={styles.container}>
      <header className={styles.cabecalho}>
        <div className={styles.perfil}>
          <div className={styles.avatar}>
            {perfil?.nome?.charAt(0).toUpperCase() || "A"}
          </div>

          <div>
            <strong>{perfil?.nome || "Aluno"}</strong>
            <p>Portal do estudante</p>
          </div>
        </div>
      </header>

      <div className={styles.estrutura}>
        <aside className={styles.menu}>
          <span className={styles.tituloMenu}>
            MENU PRINCIPAL
          </span>

          <button
            className={
              pagina === "inicio"
                ? styles.ativo
                : styles.itemMenu
            }
            onClick={() => navegar("inicio")}
          >
            Início
          </button>

          <button
            className={
              pagina === "matricula"
                ? styles.ativo
                : styles.itemMenu
            }
            onClick={() => navegar("matricula")}
          >
            Realizar matrícula
          </button>

          <button
            className={
              pagina === "minhas"
                ? styles.ativo
                : styles.itemMenu
            }
            onClick={() => navegar("minhas")}
          >
            Minhas matrículas
          </button>

          <button
            className={styles.itemMenu}
            onClick={sair}
          >
            Sair
          </button>
        </aside>

        <main className={styles.conteudo}>
          {carregando && (
            <div className={styles.aviso}>
              <p>Carregando informações...</p>
            </div>
          )}

          {erro && (
            <div className={styles.aviso} role="alert">
              <strong>Atenção</strong>
              <p>{erro}</p>
            </div>
          )}

          {mensagem && (
            <div className={styles.aviso} role="status">
              <strong>Sucesso</strong>
              <p>{mensagem}</p>
            </div>
          )}

          {semestres.length > 1 && (
            <section className={styles.cartao}>
              <label htmlFor="semestre">
                Semestre letivo
              </label>

              <select
                id="semestre"
                className={styles.pesquisa}
                value={semestre}
                onChange={(evento) => {
                  setDisciplinas([]);
                  setSemestre(evento.target.value);
                  setErro("");
                  setMensagem("");
                  setPesquisa("");
                }}
                disabled={processando}
              >
                {semestres.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </section>
          )}

          {pagina === "inicio" && (
            <>
              <h1>
                Olá, {perfil?.nome?.split(" ")[0] || "aluno"}!
              </h1>

              <p className={styles.descricao}>
                Bem-vindo ao seu portal acadêmico.
              </p>

              <div className={styles.aviso}>
                <strong>Período de matrículas</strong>

                <p>
                  {periodoAberto
                    ? `Matrículas abertas de ${formatarData(
                        periodo.dataInicio
                      )} até ${formatarData(periodo.dataFim)}.`
                    : "Não há período de matrículas aberto para o semestre selecionado."}
                </p>
              </div>

              <div className={styles.indicadores}>
                <div className={styles.indicador}>
                  <span>Disciplinas obrigatórias</span>
                  <strong>{obrigatorias} / 4</strong>
                  <small>Primeira opção</small>
                </div>

                <div className={styles.indicador}>
                  <span>Disciplinas optativas</span>
                  <strong>{optativas} / 2</strong>
                  <small>Opções alternativas</small>
                </div>

                <div className={styles.indicador}>
                  <span>Total de disciplinas</span>
                  <strong>{total}</strong>
                  <small>Disciplinas selecionadas</small>
                </div>
              </div>

              <section className={styles.cartao}>
                <h2>Minha matrícula</h2>

                <p>
                  Selecione até quatro disciplinas
                  obrigatórias e duas disciplinas
                  optativas para o próximo semestre.
                </p>

                <button
                  className={styles.botaoPrincipal}
                  onClick={() => navegar("matricula")}
                  disabled={!periodoAberto}
                >
                  Realizar matrícula
                </button>
              </section>

              <section className={styles.cartao}>
                <h2>Situação acadêmica</h2>

                <div className={styles.informacoes}>
                  <div>
                    <span>Curso</span>
                    <strong>
                      {perfil?.cursoNome || "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Semestre letivo</span>
                    <strong>{semestre || "—"}</strong>
                  </div>

                  <div>
                    <span>Situação da matrícula</span>
                    <strong>{situacaoAcademica}</strong>
                  </div>
                </div>

                <button
                  className={styles.botaoSecundario}
                  onClick={() => navegar("minhas")}
                >
                  Ver minhas matrículas
                </button>
              </section>
            </>
          )}

          {pagina === "matricula" && (
            <>
              <h1>Realizar matrícula</h1>

              <p className={styles.descricao}>
                Escolha suas disciplinas para o próximo
                semestre.
              </p>

              <div className={styles.aviso}>
                <strong>Limite de disciplinas</strong>

                <p>
                  Você pode selecionar até 4 disciplinas
                  obrigatórias e 2 optativas.
                </p>

                {!periodoAberto && (
                  <p>
                    O período de matrículas não está aberto.
                  </p>
                )}

                {perfil && !perfil.cursoId && (
                  <p>
                    Procure a Secretaria para vincular
                    seu curso.
                  </p>
                )}
              </div>

              <div className={styles.indicadores}>
                <div className={styles.indicador}>
                  <span>Obrigatórias</span>
                  <strong>{obrigatorias} / 4</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Optativas</span>
                  <strong>{optativas} / 2</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Total selecionado</span>
                  <strong>{total} / 6</strong>
                </div>
              </div>

              <section className={styles.cartao}>
                <div className={styles.topoTabela}>
                  <h2>Disciplinas disponíveis</h2>

                  <input
                    type="search"
                    className={styles.pesquisa}
                    placeholder="Pesquisar disciplina..."
                    aria-label="Pesquisar disciplina"
                    value={pesquisa}
                    onChange={(evento) =>
                      setPesquisa(evento.target.value)
                    }
                  />
                </div>

                <div className={styles.tabelaResponsiva}>
                  <table className={styles.tabela}>
                    <thead>
                      <tr>
                        <th>Disciplina</th>
                        <th>Professor</th>
                        <th>Créditos</th>
                        <th>Vagas</th>
                        <th>Situação</th>
                        <th>Ações</th>
                      </tr>
                    </thead>

                    <tbody>
                      {disciplinasFiltradas.length === 0 ? (
                        <tr>
                          <td colSpan={6}>
                            <div className={styles.vazio}>
                              <strong>
                                Nenhuma disciplina disponível
                              </strong>

                              <p>
                                As disciplinas ofertadas serão
                                exibidas aqui.
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        disciplinasFiltradas.map(
                          (disciplina) => {
                            const selecionada =
                              matriculasAtivas.some(
                                (item) =>
                                  item.disciplinaId === disciplina.id
                              );

                            return (
                              <tr key={disciplina.id}>
                                <td>{disciplina.nome}</td>
                                <td>{disciplina.professorNome}</td>
                                <td>{disciplina.creditos}</td>
                                <td>{disciplina.vagasDisponiveis}</td>

                                <td>
                                  {selecionada
                                    ? "Selecionada"
                                    : periodoAberto
                                    ? "Em oferta"
                                    : formatarSituacao(
                                        disciplina.situacao
                                      )}
                                </td>

                                <td>
                                  {selecionada ? (
                                    <span>Selecionada</span>
                                  ) : (
                                    <div className={styles.acoes}>
                                      <button
                                        className={styles.botaoPrincipal}
                                        disabled={
                                          processando ||
                                          !periodoAberto ||
                                          obrigatorias >= 4 ||
                                          disciplina.vagasDisponiveis <= 0
                                        }
                                        onClick={() =>
                                          realizarMatricula(
                                            disciplina.id,
                                            "OBRIGATORIA"
                                          )
                                        }
                                      >
                                        Obrigatória
                                      </button>

                                      <button
                                        className={styles.botaoSecundario}
                                        disabled={
                                          processando ||
                                          !periodoAberto ||
                                          optativas >= 2
                                        }
                                        onClick={() =>
                                          realizarMatricula(
                                            disciplina.id,
                                            "OPTATIVA"
                                          )
                                        }
                                      >
                                        Optativa
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          }
                        )
                      )}
                    </tbody>
                  </table>
                </div>

                <div className={styles.rodapeTabela}>
                  <button
                    className={styles.botaoPrincipal}
                    onClick={() => navegar("minhas")}
                  >
                    Revisar matrícula
                  </button>
                </div>
              </section>
            </>
          )}

          {pagina === "minhas" && (
            <>
              <h1>Minhas matrículas</h1>

              <p className={styles.descricao}>
                Consulte e gerencie suas matrículas
                do semestre.
              </p>

              <div className={styles.indicadores}>
                <div className={styles.indicador}>
                  <span>Obrigatórias</span>
                  <strong>{obrigatorias} / 4</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Optativas</span>
                  <strong>{optativas} / 2</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Total de créditos selecionados</span>
                  <strong>{creditos}</strong>
                </div>
              </div>

              <section className={styles.cartao}>
                <h2>Disciplinas matriculadas</h2>

                <div className={styles.tabelaResponsiva}>
                  <table className={styles.tabela}>
                    <thead>
                      <tr>
                        <th>Disciplina</th>
                        <th>Tipo</th>
                        <th>Créditos</th>
                        <th>Situação</th>
                        <th>Ações</th>
                      </tr>
                    </thead>

                    <tbody>
                      {matriculasSemestre.length === 0 ? (
                        <tr>
                          <td colSpan={5}>
                            <div className={styles.vazio}>
                              <strong>
                                Nenhuma matrícula disponível
                              </strong>

                              <p>
                                Suas disciplinas matriculadas
                                serão exibidas aqui.
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        matriculasSemestre.map((matricula) => (
                          <tr key={matricula.id}>
                            <td>{matricula.disciplinaNome}</td>
                            <td>{formatarTipo(matricula.tipo)}</td>
                            <td>{matricula.creditos}</td>

                            <td>
                              {formatarSituacao(matricula.situacao)}
                            </td>

                            <td>
                              {matricula.situacao === "PENDENTE" &&
                              periodoAberto ? (
                                <button
                                  className={styles.botaoSecundario}
                                  disabled={processando}
                                  onClick={() =>
                                    cancelarMatricula(matricula.id)
                                  }
                                >
                                  Cancelar
                                </button>
                              ) : (
                                "—"
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className={styles.acoes}>
                  <button
                    className={styles.botaoPrincipal}
                    onClick={() => navegar("inicio")}
                  >
                    Voltar ao início
                  </button>

                  <button
                    className={styles.botaoSecundario}
                    onClick={() => navegar("matricula")}
                    disabled={!periodoAberto}
                  >
                    Adicionar disciplinas
                  </button>
                </div>
              </section>

              <div className={styles.aviso}>
                <strong>Informações sobre a matrícula</strong>

                <p>
                  Suas escolhas são salvas automaticamente.
                  O cancelamento de disciplinas poderá ser
                  realizado durante o período de matrículas.
                  A confirmação definitiva ocorrerá após
                  o encerramento do período pela Secretaria.
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}