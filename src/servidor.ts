// servidor.ts — HTTP local do ARA 129, só em 127.0.0.1:1290.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { executarDemo } from "./demo.ts";
import { analisar, ErroFoco, planejar, validarSessoes } from "./foco.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 1290;
export const VERSAO = "1.0.0";
const LIMITE_CORPO = 1024 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroFoco("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  try {
    return JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new ErroFoco("corpo não é JSON válido");
  }
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const caminho = url.pathname;
    try {
      if (caminho === "/") {
        if (req.method !== "GET") return responderJson(res, 405, { ok: false, erro: "método não permitido" });
        const html = paginaHtml();
        res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        return res.end(html);
      }
      if (caminho === "/api/health" && req.method === "GET") {
        return responderJson(res, 200, { ok: true, agente: "ara129", porta: PORTA_PADRAO });
      }
      if (caminho === "/api/demo" && req.method === "GET") {
        return responderJson(res, 200, { ok: true, ...executarDemo() });
      }
      if (caminho === "/api/analisar" && req.method === "POST") {
        const sessoes = validarSessoes(await lerJson(req));
        return responderJson(res, 200, { ok: true, analise: analisar(sessoes) });
      }
      if (caminho === "/api/planejar" && req.method === "POST") {
        const corpo = (await lerJson(req)) as { disponivelMin?: number; focoMin?: number; pausaMin?: number };
        return responderJson(res, 200, {
          ok: true,
          plano: planejar(corpo.disponivelMin ?? 0, corpo.focoMin ?? 25, corpo.pausaMin ?? 5),
        });
      }
      return responderJson(res, 404, { ok: false, erro: "rota não encontrada" });
    } catch (e) {
      const mensagem = e instanceof Error ? e.message : "erro inesperado";
      return responderJson(res, e instanceof ErroFoco ? 400 : 500, { ok: false, erro: mensagem });
    }
  });
}

export function servir(porta = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 129 · Foco & Atenção em http://127.0.0.1:${porta} (só local, Ctrl+C para sair)`);
  });
  return servidor;
}
