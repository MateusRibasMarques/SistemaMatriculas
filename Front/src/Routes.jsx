import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { useAuth } from "./context/auth";

import Login from "./Pages/Login/Login.jsx";
import Cadastro from "./Pages/Cadastro/Cadastro.jsx";
import Aluno from "./Pages/Aluno/Aluno.jsx";
import Professor from "./Pages/Professor/Professor.jsx";
import Secretaria from "./Pages/Secretaria/Secretaria.jsx";

function RotaProtegida({ children, perfil }) {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return null;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (usuario.perfil !== perfil) {
    return (
      <Navigate
        to={`/${usuario.perfil.toLowerCase()}`}
        replace
      />
    );
  }

  return children;
}

export default function AppRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route path="/login" element={<Login />} />

        <Route path="/cadastro" element={<Cadastro />} />

        <Route
          path="/aluno"
          element={
            <RotaProtegida perfil="ALUNO">
              <Aluno />
            </RotaProtegida>
          }
        />

        <Route
          path="/professor"
          element={
            <RotaProtegida perfil="PROFESSOR">
              <Professor />
            </RotaProtegida>
          }
        />

        <Route
          path="/secretaria"
          element={
            <RotaProtegida perfil="SECRETARIA">
              <Secretaria />
            </RotaProtegida>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </AuthProvider>
  );
}