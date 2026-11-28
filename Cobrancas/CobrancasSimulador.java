
import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.nio.file.FileAlreadyExistsException;

public class CobrancasSimulador {

    private static final Path PASTA =
        Path.of("notificacoes-recebidas");

    public static void main(String[] args) throws IOException {

        Files.createDirectories(PASTA);

        HttpServer servidor = HttpServer.create(
            new InetSocketAddress("127.0.0.1", 8081),
            0
        );

        servidor.createContext(
            "/notificacoes",
            CobrancasSimulador::receber
        );

        servidor.start();

        System.out.println(
            "Sistema de cobrancas iniciado na porta 8081."
        );
    }

    private static synchronized void receber(
            HttpExchange requisicao) throws IOException {

        try {

            if (!requisicao.getRequestMethod().equals("POST")) {
                responder(requisicao, 405, "Metodo nao permitido.");
                return;
            }

            String id = requisicao.getRequestHeaders()
                .getFirst("Idempotency-Key");

            if (id == null || !id.matches("[a-zA-Z0-9_-]{1,100}")) {
                responder(requisicao, 400, "Identificador invalido.");
                return;
            }

            byte[] corpo = requisicao.getRequestBody()
                .readNBytes(65537);

            if (corpo.length == 0 || corpo.length > 65536) {
                responder(requisicao, 400, "Notificacao invalida.");
                return;
            }

            Path arquivo = PASTA.resolve(id + ".json");

            try {

                Files.write(
                    arquivo,
                    corpo,
                    StandardOpenOption.CREATE_NEW,
                    StandardOpenOption.WRITE
                );

                System.out.println(
                    "Notificacao recebida: " + id
                );

            } catch (FileAlreadyExistsException erro) {

                if (!java.util.Arrays.equals(
                        Files.readAllBytes(arquivo), corpo)) {

                    responder(
                        requisicao,
                        409,
                        "Identificador ja utilizado."
                    );

                    return;
                }

                System.out.println(
                    "Notificacao ja recebida: " + id
                );
            }

            responder(
                requisicao,
                200,
                "Notificacao recebida com sucesso."
            );

        } catch (IOException erro) {

            responder(
                requisicao,
                500,
                "Falha ao registrar notificacao."
            );

        } finally {

            requisicao.close();
        }
    }

    private static void responder(
            HttpExchange requisicao,
            int status,
            String mensagem) throws IOException {

        byte[] resposta =
            mensagem.getBytes(StandardCharsets.UTF_8);

        requisicao.getResponseHeaders().set(
            "Content-Type",
            "text/plain; charset=UTF-8"
        );

        requisicao.sendResponseHeaders(status, resposta.length);

        requisicao.getResponseBody().write(resposta);
    }
}
