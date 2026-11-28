import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { useAuth } from "../../context/auth";
import { useNavigate } from "react-router-dom";
import styles from "./Secretaria.module.css";

const chaves = [
  "cursos",
  "disciplinas",
  "alunos",
  "professores",
  "curriculos",
  "periodos",
  "matriculas",
  "cobrancas"
];

const recursos = {
  curso: "cursos",
  disciplina: "disciplinas",
  aluno: "alunos",
  professor: "professores"
};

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

async function buscarDados() {
  const valores = await Promise.all(
    chaves.map(chave => api(`/secretaria/${chave}`))
  );

  return Object.fromEntries(
    chaves.map((chave, i) => [chave, valores[i]])
  );
}

export default function Secretaria() {
  const [pagina, setPagina] = useState("inicio");
  const [pesquisa, setPesquisa] = useState("");
  const [modal, setModal] = useState(null);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [carregado, setCarregado] = useState(false);
  const [edicao, setEdicao] = useState(null);

  const { logout } = useAuth();
  const ir = useNavigate();

  const [dados, setDados] = useState({
    cursos: [],
    disciplinas: [],
    alunos: [],
    professores: [],
    curriculos: [],
    periodos: [],
    matriculas: [],
    cobrancas: []
  });

  const [cursoCurriculo, setCursoCurriculo] = useState("");
  const [semestreCurriculo, setSemestreCurriculo] = useState("");
  const [selecionadas, setSelecionadas] = useState([]);
  const [curriculoId, setCurriculoId] = useState(null);

  const [semestrePeriodo, setSemestrePeriodo] = useState("");
  const [inicio, setInicio] = useState("");
  const [fim, setFim] = useState("");

  useEffect(() => {
    let ativo = true;

    buscarDados()
      .then(registros => {
        if (!ativo) return;

        setDados(registros);
        setCarregado(true);
      })
      .catch(e => {
        if (ativo) {
          setErro(e.message);
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  async function carregar() {
    const registros = await buscarDados();

    setDados(registros);
    setCarregado(true);
  }

  async function executar(acao) {
    setErro("");
    setOcupado(true);

    try {
      await acao();
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(false);
    }
  }

  function navegar(destino) {
    setPagina(destino);
    setPesquisa("");
    setModal(null);
    setEdicao(null);
    setErro("");
  }

  const periodo = dados.periodos.find(
    p => p.semestre === semestrePeriodo
  );

  const atual =
    dados.periodos.find(p => p.situacao === "ABERTO") ||
    [...dados.periodos].sort(
      (a, b) => b.semestre.localeCompare(a.semestre)
    )[0];

  const semestre =
    pagina === "periodo"
      ? semestrePeriodo || atual?.semestre
      : atual?.semestre;

  const matriculas = dados.matriculas.filter(
    m =>
      m.semestre === semestre &&
      m.situacao !== "CANCELADA"
  );

  const ofertas = new Set(
    dados.curriculos
      .filter(c => c.semestre === semestre)
      .flatMap(c => c.disciplinasIds)
  );

  function situacaoOferta(id) {
    const periodoSemestre = dados.periodos.find(
      p => p.semestre === semestre
    );

    if (periodoSemestre?.situacao === "ENCERRADO") {
      const confirmadas = matriculas.filter(
        m =>
          m.disciplinaId === id &&
          m.situacao === "CONFIRMADA"
      ).length;

      return confirmadas >= 3 ? "ATIVA" : "CANCELADA";
    }

    return "EM_OFERTA";
  }

  function quantidade(id) {
    return matriculas.filter(
      m =>
        m.disciplinaId === id &&
        (
          m.situacao === "CONFIRMADA" ||
          m.tipo === "OBRIGATORIA"
        )
    ).length;
  }

  function nome(lista, id) {
    return lista.find(item => item.id === id)?.nome || "—";
  }

  function data(valor) {
    return valor
      ? valor.slice(0, 10).split("-").reverse().join("/")
      : "—";
  }

  function filtrar(linhas) {
    return linhas.filter(linha =>
      linha.some(valor =>
        typeof valor !== "object" &&
        String(valor ?? "")
          .toLowerCase()
          .includes(pesquisa.toLowerCase())
      )
    );
  }

  function excluir(recurso, id) {
    if (window.confirm("Deseja excluir este registro?")) {
      executar(() =>
        api(`/secretaria/${recurso}/${id}`, {
          method: "DELETE"
        })
      );
    }
  }

  function acoes(entidade, item) {
    return (
      <div className={styles.acoes}>
        <button
          className={styles.botaoSecundario}
          disabled={ocupado}
          onClick={() => {
            setErro("");
            setEdicao(item);
            setModal(entidade);
          }}
        >
          Editar
        </button>

        <button
          className={styles.botaoPerigo}
          disabled={ocupado}
          onClick={() =>
            excluir(recursos[entidade], item.id)
          }
        >
          Excluir
        </button>
      </div>
    );
  }

  function linhasCadastro(entidade) {
    return filtrar(
      dados[recursos[entidade]].map(item => {
        const acao = acoes(entidade, item);

        if (entidade === "curso") {
          return [
            item.nome,
            item.creditos,
            dados.disciplinas.filter(
              d => d.cursoId === item.id
            ).length,
            acao
          ];
        }

        if (entidade === "disciplina") {
          return [
            item.codigo,
            item.nome,
            nome(dados.cursos, item.cursoId),
            nome(dados.professores, item.professorId),
            item.creditos,
            item.situacao,
            acao
          ];
        }

        if (entidade === "aluno") {
          return [
            item.nome,
            item.matricula || "—",
            item.email,
            nome(dados.cursos, item.cursoId),
            acao
          ];
        }

        return [
          item.nome,
          item.email,
          dados.disciplinas.filter(
            d => d.professorId === item.id
          ).length,
          acao
        ];
      })
    );
  }

  function salvarCadastro(evento) {
    evento.preventDefault();

    const campos = Object.fromEntries(
      new FormData(evento.currentTarget)
    );

    if (
      "senha" in campos &&
      /^[ \t]|[ \t]$/.test(campos.senha)
    ) {
      setErro(
        "A senha não pode começar ou terminar com espaços ou tabulações."
      );
      return;
    }

    if ("creditos" in campos) {
      campos.creditos = Number(campos.creditos);
    }

    executar(async () => {
      await api(
        `/secretaria/${recursos[modal]}${
          edicao ? `/${edicao.id}` : ""
        }`,
        {
          method: edicao ? "PUT" : "POST",
          body: JSON.stringify(campos)
        }
      );

      setModal(null);
      setEdicao(null);
    });
  }

  function salvarCurriculo(evento) {
    evento.preventDefault();

    executar(async () => {
      await api(
        `/secretaria/curriculos${
          curriculoId ? `/${curriculoId}` : ""
        }`,
        {
          method: curriculoId ? "PUT" : "POST",
          body: JSON.stringify({
            semestre: semestreCurriculo,
            cursoId: cursoCurriculo,
            disciplinasIds: selecionadas
          })
        }
      );

      limparCurriculo();
    });
  }

  function limparCurriculo() {
    setCurriculoId(null);
    setSelecionadas([]);
    setCursoCurriculo("");
    setSemestreCurriculo("");
  }

  function editarCurriculo(curriculo) {
    setCurriculoId(curriculo.id);
    setSemestreCurriculo(curriculo.semestre);
    setCursoCurriculo(curriculo.cursoId);
    setSelecionadas(curriculo.disciplinasIds);
  }

  function salvarPeriodo(evento) {
    evento.preventDefault();

    executar(() =>
      api(
        `/secretaria/periodos${
          periodo ? `/${periodo.id}` : ""
        }`,
        {
          method: periodo ? "PUT" : "POST",
          body: JSON.stringify({
            semestre: semestrePeriodo,
            dataInicio: inicio,
            dataFim: fim
          })
        }
      )
    );
  }

  function selecionarPeriodo(valor) {
    setSemestrePeriodo(valor);

    const item = dados.periodos.find(
      p => p.semestre === valor
    );

    setInicio(item?.dataInicio || "");
    setFim(item?.dataFim || "");
  }

  async function sair() {
    try {
      await logout();
      ir("/login", { replace: true });
    } catch (e) {
      setErro(e.message);
    }
  }

  function renderizarIndicador(titulo, descricao, valor) {
    return (
      <div className={styles.indicador}>
        <span>{titulo}</span>

        <strong>
          {carregado ? valor ?? "—" : "—"}
        </strong>

        <small>{descricao}</small>
      </div>
    );
  }

  function renderizarTabela(colunas, mensagem, linhas = []) {
    return (
      <div className={styles.tabelaResponsiva}>
        <table className={styles.tabela}>
          <thead>
            <tr>
              {colunas.map(coluna => (
                <th key={coluna}>{coluna}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {linhas.length > 0 ? (
              linhas.map((linha, i) => (
                <tr key={i}>
                  {linha.map((valor, j) => (
                    <td key={j}>{valor}</td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={colunas.length}>
                  <div className={styles.vazio}>
                    <strong>{mensagem}</strong>
                    <p>Os registros serão exibidos aqui.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  function renderizarCadastro(
    titulo,
    descricao,
    entidade,
    colunas
  ) {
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
              onChange={evento =>
                setPesquisa(evento.target.value)
              }
            />

            <button
              className={styles.botaoPrincipal}
              disabled={ocupado}
              onClick={() => {
                setEdicao(null);
                setErro("");
                setModal(entidade);
              }}
            >
              + Novo cadastro
            </button>
          </div>

          {renderizarTabela(
            colunas,
            "Nenhum registro disponível",
            linhasCadastro(entidade)
          )}
        </section>
      </>
    );
  }

  function renderizarCampo(
    titulo,
    tipo = "text",
    placeholder = "",
    chave
  ) {
    return (
      <label className={styles.campo}>
        <span>{titulo}</span>

        <input
          type={tipo}
          name={chave}
          autoComplete={
            tipo === "password" ? "new-password" : undefined
          }
          defaultValue={edicao?.[chave] ?? ""}
          min={tipo === "number" ? 1 : undefined}
          minLength={tipo === "password" ? 6 : undefined}
          maxLength={tipo === "password" ? 72 : undefined}
          className={styles.entrada}
          placeholder={placeholder}
          required
        />
      </label>
    );
  }

  function renderizarSelecao(
    titulo,
    placeholder,
    chave,
    opcoes
  ) {
    return (
      <label className={styles.campo}>
        <span>{titulo}</span>

        <select
          className={styles.entrada}
          name={chave}
          defaultValue={edicao?.[chave] ?? ""}
          required
        >
          <option value="" disabled>
            {placeholder}
          </option>

          {opcoes.map(item => (
            <option key={item.id} value={item.id}>
              {item.nome}
            </option>
          ))}
        </select>
      </label>
    );
  }

  function fecharModal() {
    setModal(null);
    setEdicao(null);
    setErro("");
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
        onClick={fecharModal}
      >
        <section
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="tituloModal"
          onClick={evento => evento.stopPropagation()}
        >
          <div className={styles.cabecalhoModal}>
            <h2 id="tituloModal">
              {edicao ? "Editar " + modal : titulos[modal]}
            </h2>

            <button
              type="button"
              className={styles.fechar}
              aria-label="Fechar formulário"
              onClick={fecharModal}
            >
              ×
            </button>
          </div>

          <p className={styles.descricao}>
            Preencha as informações para realizar o cadastro.
          </p>

          {erro && <p role="alert">{erro}</p>}

          <form onSubmit={salvarCadastro}>
            {modal === "curso" && (
              <>
                {renderizarCampo(
                  "Nome do curso",
                  "text",
                  "Informe o nome do curso",
                  "nome"
                )}

                {renderizarCampo(
                  "Quantidade de créditos",
                  "number",
                  "Informe os créditos",
                  "creditos"
                )}
              </>
            )}

            {modal === "disciplina" && (
              <>
                {renderizarCampo(
                  "Nome da disciplina",
                  "text",
                  "Informe o nome da disciplina",
                  "nome"
                )}

                {renderizarCampo(
                  "Código",
                  "text",
                  "Informe o código da disciplina",
                  "codigo"
                )}

                {renderizarCampo(
                  "Quantidade de créditos",
                  "number",
                  "Informe os créditos",
                  "creditos"
                )}

                {renderizarSelecao(
                  "Curso",
                  "Selecione um curso",
                  "cursoId",
                  dados.cursos
                )}

                {renderizarSelecao(
                  "Professor",
                  "Selecione um professor",
                  "professorId",
                  dados.professores
                )}
              </>
            )}

            {modal === "aluno" && (
              <>
                {renderizarCampo(
                  "Nome completo",
                  "text",
                  "Informe o nome do aluno",
                  "nome"
                )}

                {renderizarCampo(
                  "E-mail",
                  "email",
                  "Informe o e-mail",
                  "email"
                )}

                {renderizarCampo(
                  "Matrícula",
                  "text",
                  "Informe o número de matrícula",
                  "matricula"
                )}

                {renderizarSelecao(
                  "Curso",
                  "Selecione um curso",
                  "cursoId",
                  dados.cursos
                )}

                {!edicao && renderizarCampo(
                  "Senha",
                  "password",
                  "Informe uma senha",
                  "senha"
                )}
              </>
            )}

            {modal === "professor" && (
              <>
                {renderizarCampo(
                  "Nome completo",
                  "text",
                  "Informe o nome do professor",
                  "nome"
                )}

                {renderizarCampo(
                  "E-mail",
                  "email",
                  "Informe o e-mail",
                  "email"
                )}

                {!edicao && renderizarCampo(
                  "Senha",
                  "password",
                  "Informe uma senha",
                  "senha"
                )}
              </>
            )}

            <div className={styles.acoesModal}>
              <button
                type="button"
                className={styles.botaoSecundario}
                onClick={fecharModal}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className={styles.botaoPrincipal}
                disabled={ocupado}
              >
                {ocupado
                  ? "Salvando..."
                  : edicao
                    ? "Salvar alterações"
                    : "Salvar cadastro"}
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

          {paginas.map(item => (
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

          <button
            className={styles.itemMenu}
            onClick={sair}
          >
            Sair
          </button>
        </aside>

        <main className={styles.conteudo}>
          {erro && !modal && (
            <p role="alert">{erro}</p>
          )}

          {!carregado && !erro && (
            <p>Carregando registros...</p>
          )}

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
                  {atual
                    ? `${atual.semestre} — ${atual.situacao}`
                    : "Nenhum período configurado."}
                </p>
              </div>

              <div className={styles.indicadores}>
                {renderizarIndicador(
                  "Cursos cadastrados",
                  "Cursos da universidade",
                  dados.cursos.length
                )}

                {renderizarIndicador(
                  "Disciplinas cadastradas",
                  "Disciplinas disponíveis",
                  dados.disciplinas.length
                )}

                {renderizarIndicador(
                  "Professores cadastrados",
                  "Corpo docente",
                  dados.professores.length
                )}

                {renderizarIndicador(
                  "Alunos cadastrados",
                  "Corpo discente",
                  dados.alunos.length
                )}

                {renderizarIndicador(
                  "Disciplinas ativas",
                  "Ofertas do semestre",
                  dados.disciplinas.filter(
                    d =>
                      ofertas.has(d.id) &&
                      situacaoOferta(d.id) === "ATIVA"
                  ).length
                )}

                {renderizarIndicador(
                  "Matrículas realizadas",
                  "Inscrições do semestre",
                  matriculas.length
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
                    <strong>{atual?.semestre || "—"}</strong>
                  </div>

                  <div>
                    <span>Início das matrículas</span>
                    <strong>{data(atual?.dataInicio)}</strong>
                  </div>

                  <div>
                    <span>Encerramento das matrículas</span>
                    <strong>{data(atual?.dataFim)}</strong>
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

                <form onSubmit={salvarCurriculo}>
                  <div className={styles.campos}>
                    <label className={styles.campo}>
                      <span>Semestre letivo</span>

                      <input
                        className={styles.entrada}
                        value={semestreCurriculo}
                        onChange={e =>
                          setSemestreCurriculo(e.target.value)
                        }
                        placeholder="AAAA/S"
                        pattern={String.raw`[0-9]{4}\/[12]`}
                        required
                      />
                    </label>

                    <label className={styles.campo}>
                      <span>Curso</span>

                      <select
                        className={styles.entrada}
                        value={cursoCurriculo}
                        onChange={e => {
                          setCursoCurriculo(e.target.value);
                          setSelecionadas([]);
                        }}
                        required
                      >
                        <option value="">
                          Selecione um curso
                        </option>

                        {dados.cursos.map(curso => (
                          <option
                            key={curso.id}
                            value={curso.id}
                          >
                            {curso.nome}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <h2>Disciplinas disponíveis</h2>

                  {renderizarTabela(
                    [
                      "Selecionar",
                      "Disciplina",
                      "Professor",
                      "Créditos"
                    ],
                    "Nenhuma disciplina disponível",
                    dados.disciplinas
                      .filter(d => d.cursoId === cursoCurriculo)
                      .map(d => [
                        <input
                          type="checkbox"
                          aria-label={d.nome}
                          checked={selecionadas.includes(d.id)}
                          onChange={e =>
                            setSelecionadas(anteriores =>
                              e.target.checked
                                ? [...anteriores, d.id]
                                : anteriores.filter(
                                    id => id !== d.id
                                  )
                            )
                          }
                        />,
                        d.nome,
                        nome(dados.professores, d.professorId),
                        d.creditos
                      ])
                  )}

                  <div className={styles.acoes}>
                    <button
                      type="submit"
                      className={styles.botaoPrincipal}
                      disabled={
                        ocupado || selecionadas.length === 0
                      }
                    >
                      {curriculoId
                        ? "Salvar alterações"
                        : "Gerar currículo"}
                    </button>

                    {curriculoId && (
                      <button
                        type="button"
                        className={styles.botaoSecundario}
                        onClick={limparCurriculo}
                      >
                        Cancelar edição
                      </button>
                    )}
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
                  "Nenhum currículo disponível",
                  dados.curriculos.map(curriculo => [
                    curriculo.semestre,
                    nome(dados.cursos, curriculo.cursoId),
                    curriculo.disciplinasIds.length,
                    dados.periodos.find(
                      p => p.semestre === curriculo.semestre
                    )?.situacao || "AGENDADO",
                    <div className={styles.acoes}>
                      <button
                        className={styles.botaoSecundario}
                        disabled={ocupado}
                        onClick={() => editarCurriculo(curriculo)}
                      >
                        Editar
                      </button>

                      <button
                        className={styles.botaoPerigo}
                        disabled={ocupado}
                        onClick={() =>
                          excluir("curriculos", curriculo.id)
                        }
                      >
                        Excluir
                      </button>
                    </div>
                  ])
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
                  "Status das inscrições",
                  semestrePeriodo
                    ? periodo?.situacao || "—"
                    : atual?.situacao || "—"
                )}

                {renderizarIndicador(
                  "Matrículas realizadas",
                  "Inscrições do semestre",
                  matriculas.length
                )}

                {renderizarIndicador(
                  "Disciplinas lotadas",
                  "Limite de vagas atingido",
                  [...ofertas].filter(
                    id => quantidade(id) >= 60
                  ).length
                )}
              </div>

              <section className={styles.cartao}>
                <h2>Configurar período</h2>

                <form onSubmit={salvarPeriodo}>
                  <label className={styles.campo}>
                    <span>Semestre letivo</span>

                    <input
                      className={styles.entrada}
                      list="semestres"
                      value={semestrePeriodo}
                      onChange={e =>
                        selecionarPeriodo(e.target.value)
                      }
                      placeholder="AAAA/S"
                      pattern={String.raw`[0-9]{4}\/[12]`}
                      required
                    />

                    <datalist id="semestres">
                      {dados.periodos.map(p => (
                        <option
                          key={p.id}
                          value={p.semestre}
                        />
                      ))}
                    </datalist>
                  </label>

                  <div className={styles.campos}>
                    <label className={styles.campo}>
                      <span>Data de início</span>

                      <input
                        type="date"
                        className={styles.entrada}
                        value={inicio}
                        onChange={e => setInicio(e.target.value)}
                        required
                      />
                    </label>

                    <label className={styles.campo}>
                      <span>Data de encerramento</span>

                      <input
                        type="date"
                        className={styles.entrada}
                        value={fim}
                        min={inicio}
                        onChange={e => setFim(e.target.value)}
                        required
                      />
                    </label>
                  </div>

                  <div className={styles.acoes}>
                    <button
                      type="submit"
                      className={styles.botaoPrincipal}
                      disabled={
                        ocupado ||
                        (
                          periodo &&
                          periodo.situacao !== "AGENDADO"
                        )
                      }
                    >
                      Salvar período
                    </button>

                    <button
                      type="button"
                      className={styles.botaoSecundario}
                      disabled={
                        ocupado ||
                        periodo?.situacao !== "AGENDADO"
                      }
                      onClick={() =>
                        executar(() =>
                          api(
                            `/secretaria/periodos/${periodo.id}/abrir`,
                            { method: "PATCH" }
                          )
                        )
                      }
                    >
                      Abrir matrículas
                    </button>

                    <button
                      type="button"
                      className={styles.botaoPerigo}
                      disabled={
                        ocupado ||
                        periodo?.situacao !== "ABERTO"
                      }
                      onClick={() => {
                        if (
                          window.confirm(
                            "Deseja encerrar as matrículas?"
                          )
                        ) {
                          executar(() =>
                            api(
                              `/secretaria/periodos/${periodo.id}/encerrar`,
                              { method: "PATCH" }
                            )
                          );
                        }
                      }}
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
                  "Nenhuma disciplina disponível",
                  dados.disciplinas
                    .filter(d => ofertas.has(d.id))
                    .map(d => [
                      d.nome,
                      quantidade(d.id),
                      situacaoOferta(d.id) === "CANCELADA"
                        ? 0
                        : Math.max(0, 60 - quantidade(d.id)),
                      situacaoOferta(d.id)
                    ])
                )}
              </section>
            </>
          )}

          {pagina === "cobrancas" && (
            <>
              <h1>Cobranças</h1>

              <p className={styles.descricao}>
                Acompanhe as notificações do
                sistema de cobranças.
              </p>

              <div className={styles.indicadores}>
                {renderizarIndicador(
                  "Total de notificações",
                  "Registros de cobrança",
                  dados.cobrancas.length
                )}

                {renderizarIndicador(
                  "Notificações enviadas",
                  "Envios realizados",
                  dados.cobrancas.filter(
                    c => c.situacao === "ENVIADA"
                  ).length
                )}

                {renderizarIndicador(
                  "Notificações pendentes",
                  "Aguardando envio",
                  dados.cobrancas.filter(
                    c => c.situacao === "PENDENTE"
                  ).length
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
                <h2>Envio de notificações</h2>

                <p className={styles.descricao}>
                  Reenvie as notificações pendentes ou que
                  apresentaram falha na comunicação com o
                  sistema de cobranças.
                </p>

                <div className={styles.indicadores}>
                  {renderizarIndicador(
                    "Falhas de envio",
                    "Notificações com erro",
                    dados.cobrancas.filter(
                      c => c.situacao === "FALHA"
                    ).length
                  )}
                </div>

                <div className={styles.acoes}>
                  <button
                    className={styles.botaoPrincipal}
                    disabled={
                      ocupado ||
                      !dados.cobrancas.some(
                        c =>
                          c.situacao === "PENDENTE" ||
                          c.situacao === "FALHA"
                      )
                    }
                    onClick={() =>
                      executar(() =>
                        api(
                          "/secretaria/cobrancas/enviar-pendentes",
                          {
                            method: "POST"
                          }
                        )
                      )
                    }
                  >
                    {ocupado
                      ? "Enviando..."
                      : "Enviar notificações pendentes"}
                  </button>

                  <button
                    className={styles.botaoSecundario}
                    disabled={ocupado}
                    onClick={() =>
                      executar(() => Promise.resolve())
                    }
                  >
                    Atualizar
                  </button>
                </div>
              </section>

              <section className={styles.cartao}>
                <div className={styles.topoTabela}>
                  <h2>Histórico de notificações</h2>

                  <input
                    type="search"
                    className={styles.pesquisa}
                    placeholder="Pesquisar aluno..."
                    aria-label="Pesquisar aluno"
                    value={pesquisa}
                    onChange={evento =>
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
                  "Nenhuma notificação disponível",
                  filtrar(
                    dados.cobrancas.map(c => [
                      nome(dados.alunos, c.alunoId),
                      c.semestre,
                      c.matriculasIds?.length ?? 0,
                      data(c.dataEnvio),
                      c.situacao
                    ])
                  )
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