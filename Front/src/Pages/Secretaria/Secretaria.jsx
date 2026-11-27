
import styles from "./Secretaria.module.css";

export default function Secretaria() {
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

          <button className={styles.ativo}>
            Início
          </button>
        </aside>

        <main className={styles.conteudo}>
          <h1>Olá, secretaria!</h1>

          <p className={styles.descricao}>
            Gerencie as informações acadêmicas da universidade.
          </p>

          <div className={styles.aviso}>
            <strong>Período de matrículas</strong>

            <p>
              Acompanhe e gerencie o período de inscrições
              do semestre letivo.
            </p>
          </div>

          <div className={styles.indicadores}>
            <div className={styles.indicador}>
              <span>Cursos cadastrados</span>
              <strong>—</strong>
              <small>Cursos da universidade</small>
            </div>

            <div className={styles.indicador}>
              <span>Disciplinas cadastradas</span>
              <strong>—</strong>
              <small>Disciplinas disponíveis</small>
            </div>

            <div className={styles.indicador}>
              <span>Professores cadastrados</span>
              <strong>—</strong>
              <small>Corpo docente</small>
            </div>

            <div className={styles.indicador}>
              <span>Alunos cadastrados</span>
              <strong>—</strong>
              <small>Corpo discente</small>
            </div>

            <div className={styles.indicador}>
              <span>Disciplinas ativas</span>
              <strong>—</strong>
              <small>Ofertas do semestre</small>
            </div>

            <div className={styles.indicador}>
              <span>Matrículas realizadas</span>
              <strong>—</strong>
              <small>Inscrições do semestre</small>
            </div>
          </div>

          <section className={styles.cartao}>
            <h2>Gestão acadêmica</h2>

            <p>
              Gerencie os cursos, disciplinas, professores
              e alunos cadastrados na universidade.
            </p>

            <div className={styles.acoes}>
              <button
                className={styles.botaoPrincipal}
                disabled
              >
                Gerenciar cursos
              </button>

              <button
                className={styles.botaoSecundario}
                disabled
              >
                Gerenciar disciplinas
              </button>
            </div>
          </section>

          <section className={styles.cartao}>
            <h2>Organização do semestre</h2>

            <p>
              Organize o currículo semestral, configure
              o período de matrículas e acompanhe as
              inscrições realizadas.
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
                disabled
              >
                Gerar currículo
              </button>

              <button
                className={styles.botaoSecundario}
                disabled
              >
                Gerenciar período
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
