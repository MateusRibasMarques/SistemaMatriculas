import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Login.module.css";

const PERFIS = [
  { valor: "ALUNO", rotulo: "Aluno" },
  { valor: "PROFESSOR", rotulo: "Professor" },
  { valor: "SECRETARIA", rotulo: "Secretaria" },
];

export default function Login() {
  const [perfil, setPerfil] = useState("ALUNO");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  function entrar(e) {
    e.preventDefault();
    console.log({ perfil, email, senha });
  }

  return (
    <>
      <main className={styles.pagina}>
        <form className={styles.formulario} onSubmit={entrar}>
          <h1>Entrar no sistema</h1>
          <p className={styles.subtitulo}>
            Escolha seu perfil e use as credenciais da universidade.
          </p>

          <div className={styles.perfis}>
            {PERFIS.map((p) => (
              <button
                key={p.valor}
                type="button"
                className={perfil === p.valor ? styles.perfilAtivo : ""}
                onClick={() => setPerfil(p.valor)}
              >
                {p.rotulo}
              </button>
            ))}
          </div>

          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            placeholder="nome@universidade.edu.br"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="senha">Senha</label>
          <div className={styles.campoSenha}>
            <input
              id="senha"
              type={mostrarSenha ? "text" : "password"}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
            <button
              type="button"
              className={styles.mostrar}
              onClick={() => setMostrarSenha(!mostrarSenha)}
            >
              {mostrarSenha ? "Ocultar" : "Mostrar"}
            </button>
          </div>

          <button type="submit" className={styles.botao}>Entrar</button>

          <p className={styles.rodape}>
            Ainda não tem conta? <Link to="/cadastro">Criar cadastro</Link>
          </p>
        </form>
      </main>
    </>
  );
}