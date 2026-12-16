import assert from "node:assert/strict";
import { test } from "node:test";
import { analisar, ErroFoco, planejar, validarSessoes } from "../src/foco.ts";

test("analisar calcula foco efetivo, taxa e nota", () => {
  const a = analisar([
    { tarefa: "A", focoMin: 50, distracoes: [{ tipo: "celular", minutos: 5 }] },
    { tarefa: "B", focoMin: 50, distracoes: [] },
  ]);
  assert.equal(a.focoBrutoMin, 100);
  assert.equal(a.focoEfetivoMin, 95);
  assert.equal(a.taxaDistracao, 0.05);
  assert.equal(a.nota, 93);
  assert.equal(a.maiorSessao?.tarefa, "A");
});

test("ranking por tipo ordena por minutos e recomenda pelo dominante", () => {
  const a = analisar([
    { tarefa: "A", focoMin: 90, distracoes: [
      { tipo: "barulho", minutos: 2 },
      { tipo: "celular", minutos: 9 },
      { tipo: "celular", minutos: 1 },
    ] },
  ]);
  assert.deepEqual(a.porTipo[0], { tipo: "celular", ocorrencias: 2, minutos: 10 });
  assert.match(a.recomendacoes[0], /Celular em outro cômodo/);
});

test("sessão limpa sugere blocos maiores", () => {
  const a = analisar([{ tarefa: "Leitura", focoMin: 40, distracoes: [] }]);
  assert.equal(a.nota, 100);
  assert.match(a.recomendacoes[0], /50 min/);
});

test("validarSessoes rejeita entradas inválidas", () => {
  assert.throws(() => validarSessoes({ sessoes: [] }), ErroFoco);
  assert.throws(() => validarSessoes({ sessoes: [{ tarefa: "", focoMin: 25 }] }), ErroFoco);
  assert.throws(
    () => validarSessoes({ sessoes: [{ tarefa: "X", focoMin: 10, distracoes: [{ tipo: "celular", minutos: 11 }] }] }),
    /passam do foco/,
  );
});

test("planejar monta pomodoros com pausa longa a cada 4 focos", () => {
  const p = planejar(180);
  assert.equal(p.focos, 5);
  assert.equal(p.focoTotalMin, 125);
  assert.ok(p.blocos.some((b) => b.tipo === "pausa-longa"));
  assert.equal(p.blocos[0].inicioMin, 0);
});

test("planejar respeita tempo curto e rejeita inválidos", () => {
  assert.equal(planejar(20).focos, 0);
  assert.equal(planejar(25).focos, 1);
  assert.equal(planejar(55).focos, 2);
  assert.throws(() => planejar(0), ErroFoco);
  assert.throws(() => planejar(60, -5), ErroFoco);
});
