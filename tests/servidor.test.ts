import assert from "node:assert/strict";
import { test } from "node:test";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";

async function comServidor(fn: (base: string) => Promise<void>): Promise<void> {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const porta = (servidor.address() as AddressInfo).port;
  try {
    await fn(`http://127.0.0.1:${porta}`);
  } finally {
    servidor.close();
  }
}

test("health, demo e página respondem", async () => {
  await comServidor(async (base) => {
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.deepEqual(health, { ok: true, agente: "ara129", porta: 1290 });
    const demo = await (await fetch(`${base}/api/demo`)).json();
    assert.equal(demo.analise.focoEfetivoMin, 182);
    const pagina = await (await fetch(`${base}/`)).text();
    assert.match(pagina, /Foco &amp; Atenção/);
    assert.match(pagina, /anel/);
  });
});

test("POST /api/analisar e /api/planejar", async () => {
  await comServidor(async (base) => {
    const r = await fetch(`${base}/api/analisar`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessoes: [{ tarefa: "X", focoMin: 25, distracoes: [{ tipo: "celular", minutos: 5 }] }] }),
    });
    const dados = await r.json();
    assert.equal(dados.ok, true);
    assert.equal(dados.analise.focoEfetivoMin, 20);
    const plano = await (await fetch(`${base}/api/planejar`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ disponivelMin: 90 }),
    })).json();
    assert.equal(plano.plano.focos, 3);
  });
});

test("entrada inválida vira 400 e rota desconhecida 404", async () => {
  await comServidor(async (base) => {
    const ruim = await fetch(`${base}/api/analisar`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessoes: [] }),
    });
    assert.equal(ruim.status, 400);
    const naoAchou = await fetch(`${base}/api/nada`);
    assert.equal(naoAchou.status, 404);
  });
});
