// grafico.ts — SVG determinístico gerado pelo próprio código:
// foco efetivo x distraído por sessão da demonstração, preto e lima.
import { SESSOES_DEMO } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function graficoSvg(): string {
  const W = 880, H = 420, base = 340, topo = 70;
  const max = Math.max(...SESSOES_DEMO.map((s) => s.focoMin));
  const largura = 120, passo = 190, x0 = 90;
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<rect width="${W}" height="${H}" rx="24" fill="#050705"/>`,
    `<text x="48" y="46" font-family="DejaVu Sans, sans-serif" font-size="24" font-weight="bold" fill="#f2ffe0">ARA 129 · Foco efetivo por sessão</text>`,
    `<line x1="48" y1="${base}" x2="${W - 48}" y2="${base}" stroke="#2a331f" stroke-width="2"/>`,
  ];
  SESSOES_DEMO.forEach((s, i) => {
    const distraido = s.distracoes.reduce((a, d) => a + d.minutos, 0);
    const efetivo = s.focoMin - distraido;
    const x = x0 + i * passo;
    const hE = Math.round(((base - topo) * efetivo) / max);
    const hD = Math.round(((base - topo) * distraido) / max);
    partes.push(
      `<rect x="${x}" y="${base - hE}" width="${largura}" height="${hE}" rx="10" fill="#b6ff2e"/>`,
      `<rect x="${x}" y="${base - hE - hD}" width="${largura}" height="${hD}" rx="10" fill="#ff4d6d"/>`,
      `<text x="${x + largura / 2}" y="${base - hE - hD - 12}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="20" font-weight="bold" fill="#b6ff2e">${efetivo} min</text>`,
      `<text x="${x + largura / 2}" y="${base + 28}" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="15" fill="#c9d6b8">${esc(s.tarefa)}</text>`,
    );
  });
  partes.push(
    `<rect x="48" y="${H - 34}" width="16" height="16" rx="4" fill="#b6ff2e"/>`,
    `<text x="72" y="${H - 21}" font-family="DejaVu Sans, sans-serif" font-size="14" fill="#c9d6b8">foco efetivo</text>`,
    `<rect x="200" y="${H - 34}" width="16" height="16" rx="4" fill="#ff4d6d"/>`,
    `<text x="224" y="${H - 21}" font-family="DejaVu Sans, sans-serif" font-size="14" fill="#c9d6b8">distraído</text>`,
    "</svg>",
  );
  return partes.join("\n") + "\n";
}
