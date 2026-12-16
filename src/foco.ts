// foco.ts — núcleo do ARA 129 Foco & Atenção.
// Plano pomodoro determinístico + análise de sessões registradas:
// foco efetivo, taxa de distração, ranking por tipo, nota de 0 a 100
// e recomendações práticas por tipo dominante. Só biblioteca padrão.

export interface Distracao {
  tipo: string;
  minutos: number;
}

export interface Sessao {
  tarefa: string;
  focoMin: number;
  distracoes: Distracao[];
}

export interface BlocoPlano {
  tipo: "foco" | "pausa" | "pausa-longa";
  minutos: number;
  inicioMin: number;
}

export interface Analise {
  totalSessoes: number;
  focoBrutoMin: number;
  distraidoMin: number;
  focoEfetivoMin: number;
  taxaDistracao: number;
  ocorrencias: number;
  maiorSessao: { tarefa: string; focoMin: number } | null;
  porTipo: { tipo: string; ocorrencias: number; minutos: number }[];
  nota: number;
  recomendacoes: string[];
}

export class ErroFoco extends Error {}

function arred(n: number, casas = 4): number {
  const f = 10 ** casas;
  return Math.round(n * f) / f;
}

export function validarSessoes(dados: unknown): Sessao[] {
  const bruto = Array.isArray(dados)
    ? dados
    : (dados as { sessoes?: unknown })?.sessoes;
  if (!Array.isArray(bruto) || bruto.length === 0) {
    throw new ErroFoco("esperado {\"sessoes\": [...]} com ao menos uma sessão");
  }
  return bruto.map((item, i) => {
    const s = item as Partial<Sessao>;
    if (typeof s?.tarefa !== "string" || s.tarefa.trim() === "") {
      throw new ErroFoco(`sessão ${i + 1}: "tarefa" precisa ser texto não vazio`);
    }
    if (typeof s.focoMin !== "number" || !(s.focoMin > 0) || s.focoMin > 24 * 60) {
      throw new ErroFoco(`sessão ${i + 1}: "focoMin" precisa ser número entre 0 e 1440`);
    }
    const distracoesBrutas = s.distracoes ?? [];
    if (!Array.isArray(distracoesBrutas)) {
      throw new ErroFoco(`sessão ${i + 1}: "distracoes" precisa ser uma lista`);
    }
    const distracoes = distracoesBrutas.map((d, j) => {
      const dist = d as Partial<Distracao>;
      if (typeof dist?.tipo !== "string" || dist.tipo.trim() === "") {
        throw new ErroFoco(`sessão ${i + 1}, distração ${j + 1}: "tipo" precisa ser texto`);
      }
      if (typeof dist.minutos !== "number" || dist.minutos < 0) {
        throw new ErroFoco(`sessão ${i + 1}, distração ${j + 1}: "minutos" precisa ser >= 0`);
      }
      return { tipo: dist.tipo.trim().toLowerCase(), minutos: dist.minutos };
    });
    const totalDistraido = distracoes.reduce((a, d) => a + d.minutos, 0);
    if (totalDistraido > s.focoMin) {
      throw new ErroFoco(
        `sessão ${i + 1}: distrações (${totalDistraido} min) passam do foco registrado (${s.focoMin} min)`,
      );
    }
    return { tarefa: s.tarefa.trim(), focoMin: s.focoMin, distracoes };
  });
}

const DICAS: Record<string, string> = {
  celular: "Celular em outro cômodo ou no modo não perturbe durante o bloco de foco.",
  "aba nova": "Feche as abas fora da tarefa e anote a curiosidade num papel para depois.",
  redes: "Saia das redes no bloco de foco; marque um horário fixo para olhar.",
  barulho: "Fone com ruído branco ou mude de ambiente nos blocos mais longos.",
  pessoas: "Avise o horário do bloco e combine um sinal de 'não interrompa'.",
  fome: "Lanche e água antes do bloco: fome vira distração disfarçada.",
  notificacoes: "Desligue notificações não urgentes; só ligação de emergência passa.",
};

export function analisar(sessoes: Sessao[]): Analise {
  if (sessoes.length === 0) throw new ErroFoco("nenhuma sessão para analisar");
  const focoBrutoMin = sessoes.reduce((a, s) => a + s.focoMin, 0);
  const distraidoMin = sessoes.reduce(
    (a, s) => a + s.distracoes.reduce((b, d) => b + d.minutos, 0),
    0,
  );
  const ocorrencias = sessoes.reduce((a, s) => a + s.distracoes.length, 0);
  const taxaDistracao = focoBrutoMin === 0 ? 0 : arred(distraidoMin / focoBrutoMin);
  const mapa = new Map<string, { tipo: string; ocorrencias: number; minutos: number }>();
  for (const s of sessoes) {
    for (const d of s.distracoes) {
      const atual = mapa.get(d.tipo) ?? { tipo: d.tipo, ocorrencias: 0, minutos: 0 };
      atual.ocorrencias += 1;
      atual.minutos += d.minutos;
      mapa.set(d.tipo, atual);
    }
  }
  const porTipo = [...mapa.values()].sort(
    (a, b) => b.minutos - a.minutos || b.ocorrencias - a.ocorrencias || a.tipo.localeCompare(b.tipo),
  );
  const maior = [...sessoes].sort((a, b) => b.focoMin - a.focoMin)[0];
  // Nota: parte de 100, perde proporcional à taxa de distração e até
  // 20 pontos pela frequência de interrupções (2 por ocorrência).
  const nota = Math.max(
    0,
    Math.min(100, Math.round(100 * (1 - taxaDistracao) - Math.min(20, ocorrencias * 2))),
  );
  const recomendacoes: string[] = [];
  for (const t of porTipo.slice(0, 3)) {
    recomendacoes.push(DICAS[t.tipo] ?? `Observe o padrão de "${t.tipo}" e tire o gatilho do alcance antes do bloco.`);
  }
  if (taxaDistracao > 0.15) {
    recomendacoes.push("Taxa de distração acima de 15%: encurte o bloco para 25 min até estabilizar.");
  } else if (ocorrencias === 0) {
    recomendacoes.push("Nenhuma distração registrada: tente blocos de 50 min para subir o nível.");
  }
  return {
    totalSessoes: sessoes.length,
    focoBrutoMin,
    distraidoMin,
    focoEfetivoMin: focoBrutoMin - distraidoMin,
    taxaDistracao,
    ocorrencias,
    maiorSessao: { tarefa: maior.tarefa, focoMin: maior.focoMin },
    porTipo,
    nota,
    recomendacoes,
  };
}

// Plano pomodoro: blocos de foco com pausa curta entre eles e pausa
// longa depois de cada 4 focos. Só entram blocos inteiros que cabem
// no tempo disponível; a sobra é devolvida como `sobraMin`.
export function planejar(
  disponivelMin: number,
  focoMin = 25,
  pausaMin = 5,
  pausaLongaMin = 15,
): { blocos: BlocoPlano[]; focos: number; focoTotalMin: number; sobraMin: number } {
  for (const [nome, valor] of Object.entries({ disponivelMin, focoMin, pausaMin, pausaLongaMin })) {
    if (typeof valor !== "number" || !(valor > 0)) {
      throw new ErroFoco(`"${nome}" precisa ser número positivo`);
    }
  }
  const blocos: BlocoPlano[] = [];
  let relogio = 0;
  let focos = 0;
  while (relogio + focoMin <= disponivelMin) {
    blocos.push({ tipo: "foco", minutos: focoMin, inicioMin: relogio });
    relogio += focoMin;
    focos += 1;
    const longa = focos % 4 === 0;
    const pausa = longa ? pausaLongaMin : pausaMin;
    // Pausa só entra se ainda couber outro foco depois dela.
    if (relogio + pausa + focoMin <= disponivelMin) {
      blocos.push({ tipo: longa ? "pausa-longa" : "pausa", minutos: pausa, inicioMin: relogio });
      relogio += pausa;
    } else {
      break;
    }
  }
  return { blocos, focos, focoTotalMin: focos * focoMin, sobraMin: disponivelMin - relogio };
}

export function formatarAnalise(a: Analise): string {
  const linhas = [
    `Sessões analisadas: ${a.totalSessoes}`,
    `Foco bruto: ${a.focoBrutoMin} min · distraído: ${a.distraidoMin} min · efetivo: ${a.focoEfetivoMin} min`,
    `Taxa de distração: ${(a.taxaDistracao * 100).toFixed(1)}% em ${a.ocorrencias} ocorrência(s)`,
    a.maiorSessao ? `Maior sessão: ${a.maiorSessao.tarefa} (${a.maiorSessao.focoMin} min)` : "",
    `Nota de foco: ${a.nota}/100`,
  ];
  if (a.porTipo.length > 0) {
    linhas.push("Distrações por tipo:");
    for (const t of a.porTipo) {
      linhas.push(`  - ${t.tipo}: ${t.ocorrencias}x, ${t.minutos} min`);
    }
  }
  linhas.push("Recomendações:");
  for (const r of a.recomendacoes) linhas.push(`  * ${r}`);
  return linhas.filter(Boolean).join("\n");
}

export function formatarPlano(p: ReturnType<typeof planejar>): string {
  const rotulo = { foco: "FOCO", pausa: "pausa", "pausa-longa": "PAUSA LONGA" } as const;
  const linhas = p.blocos.map(
    (b) => `  ${String(b.inicioMin).padStart(3, "0")} min  ${rotulo[b.tipo]} (${b.minutos} min)`,
  );
  linhas.push(`Total: ${p.focos} bloco(s) de foco, ${p.focoTotalMin} min de foco, sobra de ${p.sobraMin} min.`);
  return linhas.join("\n");
}
