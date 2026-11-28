import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/auth";
import styles from "./Professor.module.css";

export default function Professor() {
  const { usuario, logout } = useAuth();
  const ir = useNavigate();

  const [pagina, setPagina] = useState("inicio");
  const [pesquisa, setPesquisa] = useState("");
  const [disciplina, setDisciplina] = useState("");
  const [periodos, setPeriodos] = useState([]);
  const [semestre, setSemestre] = useState("");
  const [disciplinas, setDisciplinas] = useState([]);
  const [alunos, setAlunos] = useState([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  const periodo = periodos.find(
    (item) => item.semestre === semestre
  );

  const disciplinaSelecionada = disciplinas.find(
    (item) => item.id === disciplina
  );

  const totalDisciplinas = disciplinas.length;

  const totalAlunos = disciplinas.reduce(
    (total, item) => total + item.matriculados,
    0
  );

  const disciplinasAtivas = disciplinas.filter(
    (item) => item.situacao === "ATIVA"
  ).length;

  const disciplinasCanceladas = disciplinas.filter(
    (item) => item.situacao === "CANCELADA"
  ).length;

  const disciplinasFiltradas = disciplinas.filter(
    (item) =>
      `${item.nome} ${item.codigo} ${item.cursoNome}`
        .toLowerCase()
        .includes(pesquisa.toLowerCase())
  );

  const alunosFiltrados = alunos.filter(
    (item) =>
      `${item.nome} ${item.matricula} ${item.email} ${item.cursoNome}`
        .toLowerCase()
        .includes(pesquisa.toLowerCase())
  );

  function formatarSituacao(situacao) {
    const situacoes = {
      EM_OFERTA: "Em oferta",
      ATIVA: "Ativa",
      CANCELADA: "Cancelada",
      ABERTO: "Aberto",
      ENCERRADO: "Encerrado",
      AGENDADO: "Agendado"
    };

    return situacoes[situacao] || situacao || "—";
  }

  function navegar(destino) {
    setPagina(destino);
    setPesquisa("");
    setErro("");
  }

  function selecionarSemestre(valor) {
    setSemestre(valor);
    setDisciplina("");
    setDisciplinas([]);
    setAlunos([]);
    setPesquisa("");
    setErro("");
  }

  function selecionarDisciplina(valor) {
    setDisciplina(valor);
    setAlunos([]);
    setPesquisa("");
    setErro("");
  }

  function consultarAlunos(id) {
    selecionarDisciplina(id);
    navegar("alunos");
  }

  useEffect(() => {
    let ativo = true;

    api("/professor/periodos")
      .then((dados) => {
        if (!ativo) return;

        const ordenados = [...dados].sort(
          (a, b) => b.semestre.localeCompare(a.semestre)
        );

        setPeriodos(ordenados);

        const semestreInicial =
          ordenados.find(
            (item) => item.situacao === "ABERTO"
          )?.semestre ||
          ordenados[0]?.semestre ||
          "";

        setSemestre(semestreInicial);
      })
      .catch((error) => {
        if (ativo) {
          setErro(
            error.message ||
              "Não foi possível carregar os períodos."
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

    if (!semestre) return;

    api(
      `/professor/disciplinas?semestre=${encodeURIComponent(semestre)}`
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
  }, [semestre]);

  useEffect(() => {
    let ativo = true;

    if (!disciplina || !semestre) return;

    api(
      `/professor/disciplinas/${encodeURIComponent(disciplina)}/alunos?semestre=${encodeURIComponent(semestre)}`
    )
      .then((dados) => {
        if (ativo) {
          setAlunos(dados);
        }
      })
      .catch((error) => {
        if (ativo) {
          setErro(
            error.message ||
              "Não foi possível carregar os alunos."
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [disciplina, semestre]);

  async function sair() {
    try {
      await logout();
      ir("/login", { replace: true });
    } catch (error) {
      setErro(
        error.message || "Não foi possível sair."
      );
    }
  }

  return (
    <div className={styles.container}>
      <header className={styles.cabecalho}>
        <div className={styles.perfil}>
          <div className={styles.avatar}>
            {usuario?.nome?.charAt(0).toUpperCase() || "P"}
          </div>

          <div>
            <strong>{usuario?.nome || "Professor"}</strong>
            <p>Portal do professor</p>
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
              pagina === "disciplinas"
                ? styles.ativo
                : styles.itemMenu
            }
            onClick={() => navegar("disciplinas")}
          >
            Minhas disciplinas
          </button>

          <button
            className={
              pagina === "alunos"
                ? styles.ativo
                : styles.itemMenu
            }
            onClick={() => navegar("alunos")}
          >
            Alunos matriculados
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

          {periodos.length > 1 && (
            <section className={styles.cartao}>
              <div className={styles.campo}>
                <label htmlFor="semestre">
                  Semestre letivo
                </label>

                <select
                  id="semestre"
                  className={styles.selecao}
                  value={semestre}
                  onChange={(evento) =>
                    selecionarSemestre(evento.target.value)
                  }
                >
                  {periodos.map((item) => (
                    <option
                      key={item.semestre}
                      value={item.semestre}
                    >
                      {item.semestre}
                    </option>
                  ))}
                </select>
              </div>
            </section>
          )}

          {pagina === "inicio" && (
            <>
              <h1>
                Olá, {usuario?.nome?.split(" ")[0] || "professor"}!
              </h1>

              <p className={styles.descricao}>
                Acompanhe suas disciplinas e seus alunos.
              </p>

              <div className={styles.aviso}>
                <strong>Semestre letivo</strong>

                <p>
                  {semestre
                    ? `Semestre ${semestre} — Período ${formatarSituacao(
                        periodo?.situacao
                      ).toLowerCase()}.`
                    : "Nenhum semestre disponível."}
                </p>
              </div>

              <div className={styles.indicadores}>
                <div className={styles.indicador}>
                  <span>Minhas disciplinas</span>
                  <strong>{totalDisciplinas}</strong>
                  <small>Disciplinas atribuídas</small>
                </div>

                <div className={styles.indicador}>
                  <span>Alunos matriculados</span>
                  <strong>{totalAlunos}</strong>
                  <small>Total de inscrições confirmadas</small>
                </div>

                <div className={styles.indicador}>
                  <span>Disciplinas ativas</span>
                  <strong>{disciplinasAtivas}</strong>
                  <small>Disciplinas do semestre</small>
                </div>
              </div>

              <section className={styles.cartao}>
                <h2>Minhas disciplinas</h2>

                <p>
                  Consulte as disciplinas que você ministra
                  e acompanhe os alunos matriculados em
                  cada uma delas.
                </p>

                <button
                  className={styles.botaoPrincipal}
                  onClick={() => navegar("disciplinas")}
                >
                  Consultar disciplinas
                </button>
              </section>

              <section className={styles.cartao}>
                <h2>Informações acadêmicas</h2>

                <div className={styles.informacoes}>
                  <div>
                    <span>Nome do professor</span>
                    <strong>{usuario?.nome || "—"}</strong>
                  </div>

                  <div>
                    <span>E-mail</span>
                    <strong>{usuario?.email || "—"}</strong>
                  </div>

                  <div>
                    <span>Semestre letivo</span>
                    <strong>{semestre || "—"}</strong>
                  </div>
                </div>
              </section>
            </>
          )}

          {pagina === "disciplinas" && (
            <>
              <h1>Minhas disciplinas</h1>

              <p className={styles.descricao}>
                Consulte as disciplinas atribuídas a você
                neste semestre.
              </p>

              <div className={styles.indicadores}>
                <div className={styles.indicador}>
                  <span>Total de disciplinas</span>
                  <strong>{totalDisciplinas}</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Disciplinas ativas</span>
                  <strong>{disciplinasAtivas}</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Disciplinas canceladas</span>
                  <strong>{disciplinasCanceladas}</strong>
                </div>
              </div>

              <section className={styles.cartao}>
                <div className={styles.topoTabela}>
                  <h2>Disciplinas atribuídas</h2>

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
                        <th>Curso</th>
                        <th>Créditos</th>
                        <th>Matriculados</th>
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
                                Suas disciplinas serão exibidas
                                aqui.
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        disciplinasFiltradas.map((item) => (
                          <tr key={item.id}>
                            <td>{item.nome}</td>
                            <td>{item.cursoNome}</td>
                            <td>{item.creditos}</td>
                            <td>{item.matriculados}</td>
                            <td>
                              {formatarSituacao(item.situacao)}
                            </td>
                            <td>
                              <button
                                className={styles.botaoSecundario}
                                onClick={() =>
                                  consultarAlunos(item.id)
                                }
                              >
                                Ver alunos
                              </button>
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
                    onClick={() => navegar("alunos")}
                  >
                    Consultar alunos
                  </button>

                  <button
                    className={styles.botaoSecundario}
                    onClick={() => navegar("inicio")}
                  >
                    Voltar
                  </button>
                </div>
              </section>
            </>
          )}

          {pagina === "alunos" && (
            <>
              <h1>Alunos matriculados</h1>

              <p className={styles.descricao}>
                Consulte os alunos matriculados em cada
                uma de suas disciplinas.
              </p>

              {periodo?.situacao === "ABERTO" && (
                <div className={styles.aviso}>
                  <strong>Período de matrículas aberto</strong>

                  <p>
                    Os alunos serão exibidos após a confirmação
                    definitiva das matrículas pela Secretaria.
                  </p>
                </div>
              )}

              <section className={styles.cartao}>
                <h2>Selecionar disciplina</h2>

                <div className={styles.campo}>
                  <label htmlFor="disciplina">
                    Disciplina
                  </label>

                  <select
                    id="disciplina"
                    className={styles.selecao}
                    value={disciplina}
                    onChange={(evento) =>
                      selecionarDisciplina(evento.target.value)
                    }
                  >
                    <option value="">
                      Selecione uma disciplina
                    </option>

                    {disciplinas.map((item) => (
                      <option
                        key={item.id}
                        value={item.id}
                      >
                        {item.nome}
                      </option>
                    ))}
                  </select>
                </div>
              </section>

              <div className={styles.indicadores}>
                <div className={styles.indicador}>
                  <span>Alunos matriculados</span>

                  <strong>
                    {disciplinaSelecionada
                      ? disciplinaSelecionada.matriculados
                      : "—"} / 60
                  </strong>
                </div>

                <div className={styles.indicador}>
                  <span>Vagas disponíveis</span>

                  <strong>
                    {disciplinaSelecionada &&
                    disciplinaSelecionada.situacao === "ATIVA"
                      ? Math.max(
                          0,
                          60 - disciplinaSelecionada.matriculados
                        )
                      : "—"}
                  </strong>
                </div>

                <div className={styles.indicador}>
                  <span>Situação da disciplina</span>

                  <strong>
                    {formatarSituacao(
                      disciplinaSelecionada?.situacao
                    )}
                  </strong>
                </div>
              </div>

              <section className={styles.cartao}>
                <div className={styles.topoTabela}>
                  <h2>Lista de alunos</h2>

                  <input
                    type="search"
                    className={styles.pesquisa}
                    placeholder="Pesquisar aluno..."
                    aria-label="Pesquisar aluno"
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
                        <th>Nome do aluno</th>
                        <th>Matrícula</th>
                        <th>E-mail</th>
                        <th>Curso</th>
                        <th>Situação</th>
                      </tr>
                    </thead>

                    <tbody>
                      {alunosFiltrados.length === 0 ? (
                        <tr>
                          <td colSpan={5}>
                            <div className={styles.vazio}>
                              <strong>
                                Nenhum aluno para exibir
                              </strong>

                              <p>
                                {!disciplina
                                  ? "Selecione uma disciplina para consultar seus alunos."
                                  : "Nenhum aluno encontrado com os filtros atuais."}
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        alunosFiltrados.map((aluno) => (
                          <tr key={aluno.id}>
                            <td>{aluno.nome}</td>
                            <td>{aluno.matricula}</td>
                            <td>{aluno.email}</td>
                            <td>{aluno.cursoNome}</td>
                            <td>Confirmada</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className={styles.acoes}>
                  <button
                    className={styles.botaoSecundario}
                    onClick={() => navegar("disciplinas")}
                  >
                    Voltar para disciplinas
                  </button>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}