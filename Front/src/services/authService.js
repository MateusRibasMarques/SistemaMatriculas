import { api } from "./api";

export function login(dados) {
    return api("/auth/login", {
        method: "POST",
        body: JSON.stringify(dados)
    });
}

export function cadastrar(dados) {
    return api("/auth/cadastro", {
        method: "POST",
        body: JSON.stringify(dados)
    });
}

export function buscarUsuario() {
    return api("/auth/me");
}

export function logout() {
    return api("/auth/logout", {
        method: "POST"
    });
}