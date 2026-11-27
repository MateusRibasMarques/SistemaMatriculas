import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/auth";
import styles from "./Cadastro.module.css";

const PERFIS = [
  { valor: "ALUNO", rotulo: "Aluno" },
  { valor: "PROFESSOR", rotulo: "Professor" },
  { valor: "SECRETARIA", rotulo: "Secretaria" },
];

export default function Cadastro() {
  const navegar = useNavigate();
  const { cadastrar } = useAuth();

  const perfil = "ALUNO";

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function realizarCadastro(e) {
    e.preventDefault();

    if (/^[ \t]|[ \t]$/.test(senha)) {
      setErro("A senha não pode começar ou terminar com espaços ou tabulações.");
      return;
    }

    setErro("");
    setCarregando(true);

    try {
      await cadastrar({ perfil, nome, email, senha });

      navegar("/login", { replace: true });
    } catch (erro) {
      setErro(
        erro.status === 409
          ? "Este e-mail já está cadastrado."
          : "Não foi possível realizar o cadastro."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <>
      <main className={styles.pagina}>
        <form
          className={styles.formulario}
          onSubmit={realizarCadastro}
        >
          <h1>Criar cadastro</h1>

          <p className={styles.subtitulo}>
            Crie sua conta de aluno no sistema de matrículas.
          </p>

          <div className={styles.perfis}>
            {PERFIS.map((p) => (
              <button
                key={p.valor}
                type="button"
                className={perfil === p.valor ? styles.perfilAtivo : ""}
                disabled={p.valor !== "ALUNO"}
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
            required
          />

          <label htmlFor="email">E-mail</label>

          <input
            id="email"
            type="email"
            placeholder="nome@universidade.edu.br"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="senha">Senha</label>

          <input
            id="senha"
            type="password"
            autoComplete="new-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            minLength={6}
            maxLength={72}
            required
          />

          {erro && <p role="alert">{erro}</p>}

          <button
            type="submit"
            className={styles.botao}
            disabled={carregando}
          >
            {carregando ? "Cadastrando..." : "Criar cadastro"}
          </button>

          <p className={styles.rodape}>
            Já tem conta? <Link to="/login">Entrar</Link>
          </p>
        </form>
      </main>
    </>
  );
}
