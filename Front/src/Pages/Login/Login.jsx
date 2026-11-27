import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/auth";
import styles from "./Login.module.css";

const PERFIS = [
  { valor: "ALUNO", rotulo: "Aluno" },
  { valor: "PROFESSOR", rotulo: "Professor" },
  { valor: "SECRETARIA", rotulo: "Secretaria" },
];

export default function Login() {
  const navegar = useNavigate();
  const { login } = useAuth();

  const [perfil, setPerfil] = useState("ALUNO");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar(e) {
    e.preventDefault();

    setErro("");
    setCarregando(true);

    try {
      const usuario = await login({ perfil, email, senha });

      navegar(`/${usuario.perfil.toLowerCase()}`, {
        replace: true,
      });
    } catch (erro) {
      setErro(
        erro.status === 401
          ? "E-mail, senha ou perfil inválido."
          : "Não foi possível entrar no sistema."
      );
    } finally {
      setCarregando(false);
    }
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
            required
          />

          <label htmlFor="senha">Senha</label>

          <div className={styles.campoSenha}>
            <input
              id="senha"
              type={mostrarSenha ? "text" : "password"}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />

            <button
              type="button"
              className={styles.mostrar}
              onClick={() => setMostrarSenha(!mostrarSenha)}
            >
              {mostrarSenha ? "Ocultar" : "Mostrar"}
            </button>
          </div>

          {erro && <p role="alert">{erro}</p>}

          <button
            type="submit"
            className={styles.botao}
            disabled={carregando}
          >
            {carregando ? "Entrando..." : "Entrar"}
          </button>

          <p className={styles.rodape}>
            Ainda não tem conta? <Link to="/cadastro">Criar cadastro</Link>
          </p>
        </form>
      </main>
    </>
  );
}