import styles from "./Professor.module.css";
export default function Professor() {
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

          <button className={styles.ativo}>
            Início
          </button>
        </aside>

        <main className={styles.conteudo}>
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
              disabled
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
        </main>
      </div>
    </div>
  );
}
