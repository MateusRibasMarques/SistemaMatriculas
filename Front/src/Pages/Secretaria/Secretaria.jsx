
import { useState } from "react";
import styles from "./Secretaria.module.css";

export default function Secretaria() {
  const [pagina, setPagina] = useState("inicio");
  const [pesquisa, setPesquisa] = useState("");
  const [modal, setModal] = useState(null);

  const paginas = [
    { id: "inicio", nome: "Início" },
    { id: "cursos", nome: "Cursos" },
    { id: "disciplinas", nome: "Disciplinas" },
    { id: "alunos", nome: "Alunos" },
    { id: "professores", nome: "Professores" },
    { id: "curriculo", nome: "Currículo semestral" },
    { id: "periodo", nome: "Período de matrículas" },
    { id: "cobrancas", nome: "Cobranças" }
  ];

  function navegar(destino) {
    setPagina(destino);
    setPesquisa("");
    setModal(null);
  }

  function renderizarIndicador(titulo, descricao) {
    return (
      <div className={styles.indicador}>
        <span>{titulo}</span>
        <strong>—</strong>
        <small>{descricao}</small>
      </div>
    );
  }

  function renderizarTabela(colunas, mensagem) {
    return (
      <div className={styles.tabelaResponsiva}>
        <table className={styles.tabela}>
          <thead>
            <tr>
              {colunas.map((coluna) => (
                <th key={coluna}>{coluna}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            <tr>
              <td colSpan={colunas.length}>
                <div className={styles.vazio}>
                  <strong>{mensagem}</strong>
                  <p>Os registros serão exibidos aqui.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  function renderizarCadastro(titulo, descricao, entidade, colunas) {
    return (
      <>
        <h1>{titulo}</h1>

        <p className={styles.descricao}>
          {descricao}
        </p>

        <section className={styles.cartao}>
          <div className={styles.topoTabela}>
            <input
              type="search"
              className={styles.pesquisa}
              placeholder="Pesquisar..."
              aria-label={`Pesquisar ${titulo.toLowerCase()}`}
              value={pesquisa}
              onChange={(evento) =>
                setPesquisa(evento.target.value)
              }
            />

            <button
              className={styles.botaoPrincipal}
              onClick={() => setModal(entidade)}
            >
              + Novo cadastro
            </button>
          </div>

          {renderizarTabela(
            colunas,
            "Nenhum registro disponível"
          )}
        </section>
      </>
    );
  }

  function renderizarCampo(
    titulo,
    tipo = "text",
    placeholder = ""
  ) {
    return (
      <label className={styles.campo}>
        <span>{titulo}</span>

        <input
          type={tipo}
          className={styles.entrada}
          placeholder={placeholder}
          required
        />
      </label>
    );
  }

  function renderizarSelecao(titulo, placeholder) {
    return (
      <label className={styles.campo}>
        <span>{titulo}</span>

        <select
          className={styles.entrada}
          defaultValue=""
          required
        >
          <option value="" disabled>
            {placeholder}
          </option>
        </select>
      </label>
    );
  }

  function renderizarModal() {
    const titulos = {
      curso: "Cadastrar curso",
      disciplina: "Cadastrar disciplina",
      aluno: "Cadastrar aluno",
      professor: "Cadastrar professor"
    };

    return (
      <div
        className={styles.fundoModal}
        onClick={() => setModal(null)}
      >
        <section
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="tituloModal"
          onClick={(evento) => evento.stopPropagation()}
        >
          <div className={styles.cabecalhoModal}>
            <h2 id="tituloModal">{titulos[modal]}</h2>

            <button
              type="button"
              className={styles.fechar}
              aria-label="Fechar formulário"
              onClick={() => setModal(null)}
            >
              ×
            </button>
          </div>

          <p className={styles.descricao}>
            Preencha as informações para realizar o cadastro.
          </p>

          <form onSubmit={(evento) => evento.preventDefault()}>
            {modal === "curso" && (
              <>
                {renderizarCampo(
                  "Nome do curso",
                  "text",
                  "Informe o nome do curso"
                )}

                {renderizarCampo(
                  "Quantidade de créditos",
                  "number",
                  "Informe os créditos"
                )}
              </>
            )}

            {modal === "disciplina" && (
              <>
                {renderizarCampo(
                  "Nome da disciplina",
                  "text",
                  "Informe o nome da disciplina"
                )}

                {renderizarCampo(
                  "Código",
                  "text",
                  "Informe o código da disciplina"
                )}

                {renderizarCampo(
                  "Quantidade de créditos",
                  "number",
                  "Informe os créditos"
                )}

                {renderizarSelecao(
                  "Curso",
                  "Selecione um curso"
                )}

                {renderizarSelecao(
                  "Professor",
                  "Selecione um professor"
                )}
              </>
            )}

            {modal === "aluno" && (
              <>
                {renderizarCampo(
                  "Nome completo",
                  "text",
                  "Informe o nome do aluno"
                )}

                {renderizarCampo(
                  "E-mail",
                  "email",
                  "Informe o e-mail"
                )}

                {renderizarCampo(
                  "Matrícula",
                  "text",
                  "Informe o número de matrícula"
                )}

                {renderizarSelecao(
                  "Curso",
                  "Selecione um curso"
                )}

                {renderizarCampo(
                  "Senha",
                  "password",
                  "Informe uma senha"
                )}
              </>
            )}

            {modal === "professor" && (
              <>
                {renderizarCampo(
                  "Nome completo",
                  "text",
                  "Informe o nome do professor"
                )}

                {renderizarCampo(
                  "E-mail",
                  "email",
                  "Informe o e-mail"
                )}

                {renderizarCampo(
                  "Senha",
                  "password",
                  "Informe uma senha"
                )}
              </>
            )}

            <div className={styles.acoesModal}>
              <button
                type="button"
                className={styles.botaoSecundario}
                onClick={() => setModal(null)}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className={styles.botaoPrincipal}
                disabled
              >
                Salvar cadastro
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.cabecalho}>
        <div className={styles.perfil}>
          <div className={styles.avatar}>S</div>

          <div>
            <strong>Secretaria</strong>
            <p>Portal administrativo</p>
          </div>
        </div>
      </header>

      <div className={styles.estrutura}>
        <aside className={styles.menu}>
          <span className={styles.tituloMenu}>
            MENU PRINCIPAL
          </span>

          {paginas.map((item) => (
            <button
              key={item.id}
              className={
                pagina === item.id
                  ? styles.ativo
                  : styles.itemMenu
              }
              onClick={() => navegar(item.id)}
            >
              {item.nome}
            </button>
          ))}
        </aside>

        <main className={styles.conteudo}>
          {pagina === "inicio" && (
            <>
              <h1>Olá, secretaria!</h1>

              <p className={styles.descricao}>
                Gerencie as informações acadêmicas
                da universidade.
              </p>

              <div className={styles.aviso}>
                <strong>Período de matrículas</strong>

                <p>
                  Acompanhe e gerencie o período de
                  inscrições do semestre letivo.
                </p>
              </div>

              <div className={styles.indicadores}>
                {renderizarIndicador(
                  "Cursos cadastrados",
                  "Cursos da universidade"
                )}

                {renderizarIndicador(
                  "Disciplinas cadastradas",
                  "Disciplinas disponíveis"
                )}

                {renderizarIndicador(
                  "Professores cadastrados",
                  "Corpo docente"
                )}

                {renderizarIndicador(
                  "Alunos cadastrados",
                  "Corpo discente"
                )}

                {renderizarIndicador(
                  "Disciplinas ativas",
                  "Ofertas do semestre"
                )}

                {renderizarIndicador(
                  "Matrículas realizadas",
                  "Inscrições do semestre"
                )}
              </div>

              <section className={styles.cartao}>
                <h2>Gestão acadêmica</h2>

                <p>
                  Gerencie os cursos, disciplinas,
                  professores e alunos cadastrados
                  na universidade.
                </p>

                <div className={styles.acoes}>
                  <button
                    className={styles.botaoPrincipal}
                    onClick={() => navegar("cursos")}
                  >
                    Gerenciar cursos
                  </button>

                  <button
                    className={styles.botaoSecundario}
                    onClick={() => navegar("disciplinas")}
                  >
                    Gerenciar disciplinas
                  </button>

                  <button
                    className={styles.botaoSecundario}
                    onClick={() => navegar("alunos")}
                  >
                    Gerenciar alunos
                  </button>

                  <button
                    className={styles.botaoSecundario}
                    onClick={() => navegar("professores")}
                  >
                    Gerenciar professores
                  </button>
                </div>
              </section>

              <section className={styles.cartao}>
                <h2>Organização do semestre</h2>

                <p>
                  Organize o currículo semestral e
                  configure o período de matrículas.
                </p>

                <div className={styles.informacoes}>
                  <div>
                    <span>Semestre letivo</span>
                    <strong>—</strong>
                  </div>

                  <div>
                    <span>Início das matrículas</span>
                    <strong>—</strong>
                  </div>

                  <div>
                    <span>Encerramento das matrículas</span>
                    <strong>—</strong>
                  </div>
                </div>

                <div className={styles.acoes}>
                  <button
                    className={styles.botaoPrincipal}
                    onClick={() => navegar("curriculo")}
                  >
                    Gerar currículo
                  </button>

                  <button
                    className={styles.botaoSecundario}
                    onClick={() => navegar("periodo")}
                  >
                    Gerenciar período
                  </button>
                </div>
              </section>
            </>
          )}

          {pagina === "cursos" &&
            renderizarCadastro(
              "Cursos",
              "Cadastre e gerencie os cursos da universidade.",
              "curso",
              [
                "Nome do curso",
                "Créditos",
                "Disciplinas",
                "Ações"
              ]
            )}

          {pagina === "disciplinas" &&
            renderizarCadastro(
              "Disciplinas",
              "Gerencie as disciplinas, seus cursos e professores.",
              "disciplina",
              [
                "Código",
                "Disciplina",
                "Curso",
                "Professor",
                "Créditos",
                "Situação",
                "Ações"
              ]
            )}

          {pagina === "alunos" &&
            renderizarCadastro(
              "Alunos",
              "Cadastre e gerencie os alunos da universidade.",
              "aluno",
              [
                "Nome",
                "Matrícula",
                "E-mail",
                "Curso",
                "Ações"
              ]
            )}

          {pagina === "professores" &&
            renderizarCadastro(
              "Professores",
              "Cadastre e gerencie os professores da universidade.",
              "professor",
              [
                "Nome",
                "E-mail",
                "Disciplinas",
                "Ações"
              ]
            )}

          {pagina === "curriculo" && (
            <>
              <h1>Currículo semestral</h1>

              <p className={styles.descricao}>
                Organize as disciplinas ofertadas em cada
                semestre letivo.
              </p>

              <section className={styles.cartao}>
                <h2>Configuração do currículo</h2>

                <form
                  onSubmit={(evento) => evento.preventDefault()}
                >
                  <div className={styles.campos}>
                    {renderizarCampo(
                      "Semestre letivo",
                      "text",
                      "AAAA/S"
                    )}

                    {renderizarSelecao(
                      "Curso",
                      "Selecione um curso"
                    )}
                  </div>

                  <h2>Disciplinas disponíveis</h2>

                  {renderizarTabela(
                    [
                      "Selecionar",
                      "Disciplina",
                      "Professor",
                      "Créditos"
                    ],
                    "Nenhuma disciplina disponível"
                  )}

                  <div className={styles.acoes}>
                    <button
                      type="submit"
                      className={styles.botaoPrincipal}
                      disabled
                    >
                      Gerar currículo
                    </button>
                  </div>
                </form>
              </section>

              <section className={styles.cartao}>
                <h2>Currículos cadastrados</h2>

                {renderizarTabela(
                  [
                    "Semestre",
                    "Curso",
                    "Disciplinas",
                    "Situação",
                    "Ações"
                  ],
                  "Nenhum currículo disponível"
                )}
              </section>
            </>
          )}

          {pagina === "periodo" && (
            <>
              <h1>Período de matrículas</h1>

              <p className={styles.descricao}>
                Configure e acompanhe o período de
                inscrições dos alunos.
              </p>

              <div className={styles.indicadores}>
                {renderizarIndicador(
                  "Situação do período",
                  "Status das inscrições"
                )}

                {renderizarIndicador(
                  "Matrículas realizadas",
                  "Inscrições do semestre"
                )}

                {renderizarIndicador(
                  "Disciplinas lotadas",
                  "Limite de vagas atingido"
                )}
              </div>

              <section className={styles.cartao}>
                <h2>Configurar período</h2>

                <form
                  onSubmit={(evento) => evento.preventDefault()}
                >
                  {renderizarCampo(
                    "Semestre letivo",
                    "text",
                    "AAAA/S"
                  )}

                  <div className={styles.campos}>
                    {renderizarCampo(
                      "Data de início",
                      "date"
                    )}

                    {renderizarCampo(
                      "Data de encerramento",
                      "date"
                    )}
                  </div>

                  <div className={styles.acoes}>
                    <button
                      type="submit"
                      className={styles.botaoPrincipal}
                      disabled
                    >
                      Salvar período
                    </button>

                    <button
                      type="button"
                      className={styles.botaoSecundario}
                      disabled
                    >
                      Abrir matrículas
                    </button>

                    <button
                      type="button"
                      className={styles.botaoPerigo}
                      disabled
                    >
                      Encerrar matrículas
                    </button>
                  </div>
                </form>
              </section>

              <div className={styles.aviso}>
                <strong>Regras de matrícula</strong>

                <p>
                  Cada disciplina deve possuir pelo menos
                  3 alunos matriculados ao final do período
                  para permanecer ativa. O limite máximo
                  é de 60 alunos por disciplina.
                </p>
              </div>

              <section className={styles.cartao}>
                <h2>Acompanhamento das disciplinas</h2>

                {renderizarTabela(
                  [
                    "Disciplina",
                    "Matriculados",
                    "Vagas disponíveis",
                    "Situação"
                  ],
                  "Nenhuma disciplina disponível"
                )}
              </section>
            </>
          )}

          {pagina === "cobrancas" && (
            <>
              <h1>Cobranças</h1>

              <p className={styles.descricao}>
                Acompanhe as notificações enviadas ao
                sistema de cobranças.
              </p>

              <div className={styles.indicadores}>
                {renderizarIndicador(
                  "Total de notificações",
                  "Registros de cobrança"
                )}

                {renderizarIndicador(
                  "Notificações enviadas",
                  "Envios realizados"
                )}

                {renderizarIndicador(
                  "Notificações pendentes",
                  "Aguardando envio"
                )}
              </div>

              <div className={styles.aviso}>
                <strong>Integração com cobranças</strong>

                <p>
                  Após a confirmação da matrícula do aluno,
                  o sistema de cobranças deverá ser notificado.
                </p>
              </div>

              <section className={styles.cartao}>
                <div className={styles.topoTabela}>
                  <h2>Histórico de notificações</h2>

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

                {renderizarTabela(
                  [
                    "Aluno",
                    "Semestre",
                    "Disciplinas",
                    "Data de envio",
                    "Situação"
                  ],
                  "Nenhuma notificação disponível"
                )}
              </section>
            </>
          )}
        </main>
      </div>

      {modal && renderizarModal()}
    </div>
  );
}
