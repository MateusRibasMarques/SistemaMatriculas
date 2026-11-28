const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:8080/api";

export async function api(endpoint, opcoes = {}) {

    const metodo = (opcoes.method || "GET").toUpperCase();

    const headers = new Headers(opcoes.headers);

    if (opcoes.body) {
        headers.set("Content-Type", "application/json");
    }

    if (!["GET", "HEAD", "OPTIONS"].includes(metodo)) {

        const respostaCsrf = await fetch(`${API_URL}/auth/csrf`, {
            credentials: "include",
            cache: "no-store"
        });

        if (!respostaCsrf.ok) {
            throw new Error("Falha ao obter token de segurança.");
        }

        const csrf = await respostaCsrf.json();

        headers.set(csrf.headerName, csrf.token);
    }

    const resposta = await fetch(`${API_URL}${endpoint}`, {
        ...opcoes,
        method: metodo,
        headers,
        credentials: "include"
    });

    if (!resposta.ok) {

        const dados = await resposta.json().catch(() => ({}));

        const erro = new Error(
            dados.message || `Erro na requisição: ${resposta.status}`
        );

        erro.status = resposta.status;

        throw erro;
    }

    if (resposta.status === 204) {
        return null;
    }

    return resposta.json();
}