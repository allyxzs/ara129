// demo.ts — demonstração determinística e offline do ARA 129.
// Dados fictícios fixos e data de referência fixa: a saída é sempre
// a mesma, byte a byte.
import { analisar, formatarAnalise, formatarPlano, planejar } from "./foco.ts";
import type { Analise, Sessao } from "./foco.ts";

export const DATA_REFERENCIA = "2026-12-16";

export const SESSOES_DEMO: Sessao[] = [
  { tarefa: "Relatório trimestral", focoMin: 50,
    distracoes: [ { tipo: "celular", minutos: 4 }, { tipo: "aba nova", minutos: 3 } ] },
  { tarefa: "Estudar inglês", focoMin: 25,
    distracoes: [ { tipo: "barulho", minutos: 2 } ] },
  { tarefa: "Código do projeto", focoMin: 90,
    distracoes: [ { tipo: "celular", minutos: 6 }, { tipo: "pessoas", minutos: 5 }, { tipo: "celular", minutos: 3 } ] },
  { tarefa: "Leitura profunda", focoMin: 40, distracoes: [] },
];

export interface Demo {
  agente: string;
  dataReferencia: string;
  sessoes: Sessao[];
  analise: Analise;
  plano180: ReturnType<typeof planejar>;
}

export function executarDemo(): Demo {
  return {
    agente: "ara129",
    dataReferencia: DATA_REFERENCIA,
    sessoes: SESSOES_DEMO,
    analise: analisar(SESSOES_DEMO),
    plano180: planejar(180),
  };
}

export function textoDemo(): string {
  const d = executarDemo();
  return [
    "ARA 129 · Foco & Atenção — demonstração (dados fictícios, offline)",
    `Data de referência: ${d.dataReferencia}`,
    "",
    formatarAnalise(d.analise),
    "",
    "Plano pomodoro para 180 min disponíveis:",
    formatarPlano(d.plano180),
  ].join("\n");
}
