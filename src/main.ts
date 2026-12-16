#!/usr/bin/env node
// main.ts — CLI do ARA 129 Foco & Atenção.
import { readFileSync } from "node:fs";
import { textoDemo } from "./demo.ts";
import { analisar, formatarAnalise, formatarPlano, planejar, validarSessoes } from "./foco.ts";
import { graficoSvg } from "./grafico.ts";
import { servir, VERSAO } from "./servidor.ts";

const AJUDA = `ARA 129 · Foco & Atenção — treinar concentração e vencer distrações (local e privado)

Uso:
  ara129 demo                       demonstração determinística offline
  ara129 analisar <sessoes.json>    nota de foco, taxa e recomendações
  ara129 planejar <minutos> [foco]  plano pomodoro para o tempo disponível
  ara129 grafico                    SVG do foco efetivo (stdout)
  ara129 serve                      UI + API em http://127.0.0.1:1290
  ara129 --version                  versão
`;

function main(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case "demo":
        console.log(textoDemo());
        return 0;
      case "analisar": {
        if (!args[0]) throw new Error("uso: ara129 analisar <sessoes.json>");
        const dados = JSON.parse(readFileSync(args[0], "utf8"));
        console.log(formatarAnalise(analisar(validarSessoes(dados))));
        return 0;
      }
      case "planejar": {
        const disponivel = Number(args[0]);
        const foco = args[1] ? Number(args[1]) : 25;
        console.log(formatarPlano(planejar(disponivel, foco)));
        return 0;
      }
      case "grafico":
        process.stdout.write(graficoSvg());
        return 0;
      case "serve":
        servir();
        return 0;
      case "--version":
      case "version":
        console.log(`ara129 ${VERSAO}`);
        return 0;
      case "--help":
      case "-h":
      case undefined:
        console.log(AJUDA);
        return 0;
      default:
        console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
        return 2;
    }
  } catch (e) {
    console.error(`erro: ${e instanceof Error ? e.message : e}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
