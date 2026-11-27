import { useEffect, useState } from "react";
import { AuthContext } from "./auth";
import * as authService from "../services/authService";

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    authService.buscarUsuario()
      .then(setUsuario)
      .catch(() => setUsuario(null))
      .finally(() => setCarregando(false));
  }, []);

  async function login(dados) {
    const usuarioAutenticado = await authService.login(dados);

    setUsuario(usuarioAutenticado);

    return usuarioAutenticado;
  }

  async function cadastrar(dados) {
    return authService.cadastrar(dados);
  }

  async function logout() {
    await authService.logout();

    setUsuario(null);
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        carregando,
        login,
        cadastrar,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}