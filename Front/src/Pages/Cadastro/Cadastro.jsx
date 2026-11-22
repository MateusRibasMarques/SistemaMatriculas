import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Cadastro.module.css";

const PERFIS = [
  { valor: "ALUNO", rotulo: "Aluno" },
  { valor: "PROFESSOR", rotulo: "Professor" },
  { valor: "SECRETARIA", rotulo: "Secretaria" },
];

export default function Cadastro() {
  const navegar = useNavigate();
  const [perfil, setPerfil] = useState("ALUNO");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  function cadastrar(e) {
    e.preventDefault();
    console.log({ perfil, nome, email, senha });
    navegar("/login");
  }

  return (
    <>
      <main className={styles.pagina}>
        <form className={styles.formulario} onSubmit={cadastrar}>
          <h1>Criar cadastro</h1>
          <p className={styles.subtitulo}>
            Escolha como você vai usar o sistema de matrículas.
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

          <label htmlFor="nome">Nome completo</label>
          <input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            placeholder="nome@universidade.edu.br"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />

          <button type="submit" className={styles.botao}>Criar cadastro</button>

          <p className={styles.rodape}>
            Já tem conta? <Link to="/login">Entrar</Link>
          </p>
        </form>
      </main>
    </>
  );
}