
import { useState } from "react";
import styles from "./Professor.module.css";

export default function Professor() {
  const [pagina, setPagina] = useState("inicio");
  const [pesquisa, setPesquisa] = useState("");
  const [disciplina, setDisciplina] = useState("");

  function navegar(destino) {
    setPagina(destino);
    setPesquisa("");
  }

  return (
    <div className={styles.container}>
      <header className={styles.cabecalho}>
        <div className={styles.perfil}>
          <div className={styles.avatar}>P</div>

          <div>
            <strong>Professor</strong>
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
        </aside>

        <main className={styles.conteudo}>
          {pagina === "inicio" && (
            <>
              <h1>Olá, professor!</h1>

              <p className={styles.descricao}>
                Acompanhe suas disciplinas e seus alunos.
              </p>

              <div className={styles.aviso}>
                <strong>Semestre letivo</strong>

                <p>
                  Consulte as informações das disciplinas
                  ofertadas no semestre.
                </p>
              </div>

              <div className={styles.indicadores}>
                <div className={styles.indicador}>
                  <span>Minhas disciplinas</span>
                  <strong>—</strong>
                  <small>Disciplinas atribuídas</small>
                </div>

                <div className={styles.indicador}>
                  <span>Alunos matriculados</span>
                  <strong>—</strong>
                  <small>Total de inscrições</small>
                </div>

                <div className={styles.indicador}>
                  <span>Disciplinas ativas</span>
                  <strong>—</strong>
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
                    <strong>—</strong>
                  </div>

                  <div>
                    <span>E-mail</span>
                    <strong>—</strong>
                  </div>

                  <div>
                    <span>Semestre letivo</span>
                    <strong>—</strong>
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
                  <strong>—</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Disciplinas ativas</span>
                  <strong>—</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Disciplinas canceladas</span>
                  <strong>—</strong>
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
                      setDisciplina(evento.target.value)
                    }
                  >
                    <option value="">
                      Selecione uma disciplina
                    </option>
                  </select>
                </div>
              </section>

              <div className={styles.indicadores}>
                <div className={styles.indicador}>
                  <span>Alunos matriculados</span>
                  <strong>— / 60</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Vagas disponíveis</span>
                  <strong>—</strong>
                </div>

                <div className={styles.indicador}>
                  <span>Situação da disciplina</span>
                  <strong>—</strong>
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
                      <tr>
                        <td colSpan={5}>
                          <div className={styles.vazio}>
                            <strong>
                              Nenhum aluno para exibir
                            </strong>

                            <p>
                              Selecione uma disciplina para
                              consultar seus alunos.
                            </p>
                          </div>
                        </td>
                      </tr>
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
