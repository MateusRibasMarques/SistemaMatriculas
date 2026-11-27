
import { useState } from "react";
import estilos from "./Aluno.module.css";

export default function Aluno() {
  const [pagina, setPagina] = useState("inicio");
  const [pesquisa, setPesquisa] = useState("");

  function navegar(destino) {
    setPagina(destino);
    setPesquisa("");
  }

  return (
    <div className={estilos.container}>
      <header className={estilos.cabecalho}>
        <div className={estilos.perfil}>
          <div className={estilos.avatar}>A</div>

          <div>
            <strong>Aluno</strong>
            <p>Portal do estudante</p>
          </div>
        </div>
      </header>

      <div className={estilos.estrutura}>
        <aside className={estilos.menu}>
          <span className={estilos.tituloMenu}>
            MENU PRINCIPAL
          </span>

          <button
            className={
              pagina === "inicio"
                ? estilos.ativo
                : estilos.itemMenu
            }
            onClick={() => navegar("inicio")}
          >
            Início
          </button>

          <button
            className={
              pagina === "matricula"
                ? estilos.ativo
                : estilos.itemMenu
            }
            onClick={() => navegar("matricula")}
          >
            Realizar matrícula
          </button>

          <button
            className={
              pagina === "minhas"
                ? estilos.ativo
                : estilos.itemMenu
            }
            onClick={() => navegar("minhas")}
          >
            Minhas matrículas
          </button>
        </aside>

        <main className={estilos.conteudo}>
          {pagina === "inicio" && (
            <>
              <h1>Olá, aluno!</h1>

              <p className={estilos.descricao}>
                Bem-vindo ao seu portal acadêmico.
              </p>

              <div className={estilos.aviso}>
                <strong>Período de matrículas</strong>
                <p>
                  Consulte o período de inscrições
                  do semestre letivo.
                </p>
              </div>

              <div className={estilos.indicadores}>
                <div className={estilos.indicador}>
                  <span>Disciplinas obrigatórias</span>
                  <strong>— / 4</strong>
                  <small>Primeira opção</small>
                </div>

                <div className={estilos.indicador}>
                  <span>Disciplinas optativas</span>
                  <strong>— / 2</strong>
                  <small>Opções alternativas</small>
                </div>

                <div className={estilos.indicador}>
                  <span>Total de disciplinas</span>
                  <strong>—</strong>
                  <small>Disciplinas selecionadas</small>
                </div>
              </div>

              <section className={estilos.cartao}>
                <h2>Minha matrícula</h2>

                <p>
                  Selecione até quatro disciplinas
                  obrigatórias e duas disciplinas
                  optativas para o próximo semestre.
                </p>

                <button
                  className={estilos.botaoPrincipal}
                  onClick={() => navegar("matricula")}
                >
                  Realizar matrícula
                </button>
              </section>

              <section className={estilos.cartao}>
                <h2>Situação acadêmica</h2>

                <div className={estilos.informacoes}>
                  <div>
                    <span>Curso</span>
                    <strong>—</strong>
                  </div>

                  <div>
                    <span>Semestre letivo</span>
                    <strong>—</strong>
                  </div>

                  <div>
                    <span>Situação da matrícula</span>
                    <strong>—</strong>
                  </div>
                </div>

                <button
                  className={estilos.botaoSecundario}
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

              <p className={estilos.descricao}>
                Escolha suas disciplinas para o próximo
                semestre.
              </p>

              <div className={estilos.aviso}>
                <strong>Limite de disciplinas</strong>

                <p>
                  Você pode selecionar até 4 disciplinas
                  obrigatórias e 2 optativas.
                </p>
              </div>

              <div className={estilos.indicadores}>
                <div className={estilos.indicador}>
                  <span>Obrigatórias</span>
                  <strong>— / 4</strong>
                </div>

                <div className={estilos.indicador}>
                  <span>Optativas</span>
                  <strong>— / 2</strong>
                </div>

                <div className={estilos.indicador}>
                  <span>Total selecionado</span>
                  <strong>— / 6</strong>
                </div>
              </div>

              <section className={estilos.cartao}>
                <div className={estilos.topoTabela}>
                  <h2>Disciplinas disponíveis</h2>

                  <input
                    type="search"
                    className={estilos.pesquisa}
                    placeholder="Pesquisar disciplina..."
                    aria-label="Pesquisar disciplina"
                    value={pesquisa}
                    onChange={(evento) =>
                      setPesquisa(evento.target.value)
                    }
                  />
                </div>

                <div className={estilos.tabelaResponsiva}>
                  <table className={estilos.tabela}>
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
                      <tr>
                        <td colSpan={6}>
                          <div className={estilos.vazio}>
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
                    </tbody>
                  </table>
                </div>

                <div className={estilos.rodapeTabela}>
                  <button
                    className={estilos.botaoPrincipal}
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

              <p className={estilos.descricao}>
                Consulte e gerencie suas matrículas
                do semestre.
              </p>

              <div className={estilos.indicadores}>
                <div className={estilos.indicador}>
                  <span>Obrigatórias</span>
                  <strong>— / 4</strong>
                </div>

                <div className={estilos.indicador}>
                  <span>Optativas</span>
                  <strong>— / 2</strong>
                </div>

                <div className={estilos.indicador}>
                  <span>Total de créditos</span>
                  <strong>—</strong>
                </div>
              </div>

              <section className={estilos.cartao}>
                <h2>Disciplinas matriculadas</h2>

                <div className={estilos.tabelaResponsiva}>
                  <table className={estilos.tabela}>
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
                      <tr>
                        <td colSpan={5}>
                          <div className={estilos.vazio}>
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
                    </tbody>
                  </table>
                </div>

                <div className={estilos.acoes}>
                  <button
                    className={estilos.botaoPrincipal}
                    disabled
                  >
                    Confirmar matrícula
                  </button>

                  <button
                    className={estilos.botaoSecundario}
                    onClick={() => navegar("matricula")}
                  >
                    Adicionar disciplinas
                  </button>
                </div>
              </section>

              <div className={estilos.aviso}>
                <strong>Informações sobre a matrícula</strong>

                <p>
                  O cancelamento de disciplinas poderá
                  ser realizado durante o período de
                  matrículas. Após a confirmação, o
                  sistema de cobranças será notificado.
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
