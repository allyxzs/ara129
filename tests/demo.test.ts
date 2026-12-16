import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { executarDemo, textoDemo } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("demo é determinística e bate os números conhecidos", () => {
  assert.equal(textoDemo(), textoDemo());
  const d = executarDemo();
  assert.equal(d.analise.focoBrutoMin, 205);
  assert.equal(d.analise.distraidoMin, 23);
  assert.equal(d.analise.focoEfetivoMin, 182);
  assert.equal(d.plano180.focos, 5);
});

test("grafico SVG é determinístico e contém as sessões", () => {
  const svg = graficoSvg();
  assert.equal(svg, graficoSvg());
  assert.match(svg, /Leitura profunda/);
  assert.match(svg, /#b6ff2e/);
});

test("CLI demo e --version funcionam", () => {
  const demo = execFileSync("node", ["src/main.ts", "demo"], { encoding: "utf8" });
  assert.match(demo, /Nota de foco:/);
  const versao = execFileSync("node", ["src/main.ts", "--version"], { encoding: "utf8" });
  assert.match(versao, /ara129 1\.0\.0/);
});
