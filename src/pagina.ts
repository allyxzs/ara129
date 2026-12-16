// pagina.ts — UI do ARA 129: preto absoluto, lima neon, anel de
// foco como herói, pílulas de sessão e registro de distrações.
// Timer simulado acelerado (60x) para treinar o ritual em segundos.
export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 129 · Foco &amp; Atenção</title>
<style>
  * { box-sizing: border-box; margin: 0; }
  body { background: #050705; color: #f2ffe0; font-family: "Segoe UI", system-ui, sans-serif;
         min-height: 100vh; padding: 28px; background-image:
         radial-gradient(700px 420px at 18% -10%, rgba(182,255,46,.16), transparent 60%),
         radial-gradient(600px 400px at 95% 110%, rgba(255,77,109,.10), transparent 60%); }
  header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; }
  h1 { font-size: 30px; letter-spacing: .4px; }
  h1 b { color: #b6ff2e; }
  .sub { color: #9db38a; margin-top: 4px; font-size: 14px; }
  .pilulas { display: flex; gap: 8px; flex-wrap: wrap; }
  .pilula { border: 1px solid rgba(182,255,46,.35); background: rgba(255,255,255,.04);
            color: #e8ffd0; padding: 9px 18px; border-radius: 999px; cursor: pointer; font-size: 15px; }
  .pilula.ativa { background: #b6ff2e; color: #101503; font-weight: 700; box-shadow: 0 0 24px rgba(182,255,46,.45); }
  main { display: grid; grid-template-columns: 460px 1fr; gap: 22px; margin-top: 24px; }
  @media (max-width: 900px) { main { grid-template-columns: 1fr; } }
  .cartao { background: rgba(255,255,255,.045); border: 1px solid rgba(182,255,46,.18);
            border-radius: 26px; padding: 24px; backdrop-filter: blur(14px);
            box-shadow: 0 18px 50px rgba(0,0,0,.55); }
  .anel-wrap { position: relative; width: 330px; height: 330px; margin: 6px auto; }
  .anel-wrap svg { transform: rotate(-90deg); }
  .centro { position: absolute; inset: 0; display: flex; flex-direction: column;
            align-items: center; justify-content: center; gap: 2px; }
  .relogio { font-size: 64px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .estado { color: #b6ff2e; letter-spacing: 3px; font-size: 13px; text-transform: uppercase; }
  .controles { display: flex; gap: 10px; justify-content: center; margin-top: 8px; }
  button.acao { background: #b6ff2e; color: #101503; border: 0; font-weight: 700;
                padding: 12px 26px; border-radius: 999px; cursor: pointer; font-size: 15px; }
  button.fantasma { background: transparent; color: #e8ffd0; border: 1px solid rgba(182,255,46,.4);
                    padding: 12px 22px; border-radius: 999px; cursor: pointer; font-size: 15px; }
  .grade { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .numero { font-size: 44px; font-weight: 800; color: #b6ff2e; }
  .rotulo { color: #9db38a; font-size: 13px; text-transform: uppercase; letter-spacing: 1.6px; }
  h2 { font-size: 17px; margin-bottom: 12px; }
  .distracoes { display: flex; gap: 8px; flex-wrap: wrap; }
  .distracoes button { background: rgba(255,77,109,.12); border: 1px solid rgba(255,77,109,.45);
                       color: #ffd7de; padding: 9px 16px; border-radius: 999px; cursor: pointer; }
  ul { list-style: none; margin-top: 12px; display: grid; gap: 7px; }
  li { background: rgba(255,255,255,.04); border-radius: 12px; padding: 9px 13px; font-size: 14px;
       display: flex; justify-content: space-between; }
  .nota { font-size: 58px; font-weight: 800; }
  .rec { color: #c9d6b8; font-size: 14px; line-height: 1.55; }
  footer { color: #6d7f5c; font-size: 13px; margin-top: 22px; }
</style>
</head>
<body>
<header>
  <div>
    <h1>ARA 129 · <b>Foco &amp; Atenção</b></h1>
    <p class="sub">Treine concentração, registre distrações e veja sua nota subir. 100% local.</p>
  </div>
  <nav class="pilulas" id="pilulas">
    <button class="pilula ativa" data-min="25">25 min</button>
    <button class="pilula" data-min="50">50 min</button>
    <button class="pilula" data-min="90">90 min</button>
  </nav>
</header>
<main>
  <section class="cartao">
    <div class="anel-wrap">
      <svg width="330" height="330" viewBox="0 0 330 330">
        <circle cx="165" cy="165" r="148" fill="none" stroke="rgba(182,255,46,.14)" stroke-width="16"/>
        <circle id="anel" cx="165" cy="165" r="148" fill="none" stroke="#b6ff2e" stroke-width="16"
                stroke-linecap="round" stroke-dasharray="930" stroke-dashoffset="930"
                style="filter: drop-shadow(0 0 12px rgba(182,255,46,.7))"/>
      </svg>
      <div class="centro">
        <div class="estado" id="estado">pronto</div>
        <div class="relogio" id="relogio">25:00</div>
        <div class="sub">simulação acelerada 60×</div>
      </div>
    </div>
    <div class="controles">
      <button class="acao" id="iniciar">Iniciar foco</button>
      <button class="fantasma" id="zerar">Zerar</button>
    </div>
  </section>
  <div style="display:grid;gap:22px;align-content:start">
    <section class="cartao">
      <div class="grade">
        <div><div class="numero" id="efetivo">—</div><div class="rotulo">min de foco efetivo (demo)</div></div>
        <div><div class="numero" id="taxa">—</div><div class="rotulo">taxa de distração</div></div>
        <div><div class="nota" id="nota">—</div><div class="rotulo">nota de foco / 100</div></div>
        <div><div class="numero" id="ocorrencias">0</div><div class="rotulo">distrações nesta sessão</div></div>
      </div>
    </section>
    <section class="cartao">
      <h2>Bateu a distração? Registre sem sair do bloco</h2>
      <div class="distracoes">
        <button data-tipo="celular">📱 celular</button>
        <button data-tipo="aba nova">🗂 aba nova</button>
        <button data-tipo="barulho">🔊 barulho</button>
        <button data-tipo="pessoas">🗣 pessoas</button>
        <button data-tipo="fome">🍎 fome</button>
      </div>
      <ul id="registro"></ul>
      <div class="controles" style="justify-content:flex-start;margin-top:16px">
        <button class="acao" id="analisar">Analisar esta sessão</button>
      </div>
      <p class="rec" id="resultado" style="margin-top:12px"></p>
    </section>
  </div>
</main>
<footer>ARA 129 roda só em 127.0.0.1:1290 — nenhum dado sai desta máquina.</footer>
<script>
  var totalSeg = 25 * 60, restante = totalSeg, timer = null, registro = [];
  var anel = document.getElementById("anel"), relogio = document.getElementById("relogio");
  var estado = document.getElementById("estado"), CIRC = 930;
  function desenhar() {
    var m = Math.floor(restante / 60), s = restante % 60;
    relogio.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    anel.style.strokeDashoffset = String(CIRC * (restante / totalSeg));
  }
  document.getElementById("pilulas").addEventListener("click", function (e) {
    var b = e.target.closest(".pilula"); if (!b) return;
    document.querySelectorAll(".pilula").forEach(function (p) { p.classList.remove("ativa"); });
    b.classList.add("ativa");
    totalSeg = restante = Number(b.dataset.min) * 60;
    parar(); estado.textContent = "pronto"; desenhar();
  });
  function parar() { if (timer) { clearInterval(timer); timer = null; }
    document.getElementById("iniciar").textContent = "Iniciar foco"; }
  document.getElementById("iniciar").addEventListener("click", function () {
    if (timer) { parar(); estado.textContent = "pausado"; return; }
    estado.textContent = "focando";
    this.textContent = "Pausar";
    timer = setInterval(function () {
      restante -= 1;
      if (restante <= 0) { restante = 0; parar(); estado.textContent = "bloco completo 🎉"; }
      desenhar();
    }, 1000 / 60);
  });
  document.getElementById("zerar").addEventListener("click", function () {
    parar(); restante = totalSeg; registro = [];
    document.getElementById("registro").innerHTML = "";
    document.getElementById("ocorrencias").textContent = "0";
    estado.textContent = "pronto"; desenhar();
  });
  document.querySelector(".distracoes").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    registro.push({ tipo: b.dataset.tipo, minutos: 2 });
    var li = document.createElement("li");
    li.innerHTML = "<span>" + b.dataset.tipo + "</span><span>2 min</span>";
    document.getElementById("registro").appendChild(li);
    document.getElementById("ocorrencias").textContent = String(registro.length);
  });
  document.getElementById("analisar").addEventListener("click", function () {
    var feito = Math.max(1, Math.round((totalSeg - restante) / 60));
    fetch("/api/analisar", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessoes: [{ tarefa: "Sessão atual", focoMin: feito, distracoes: registro }] }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        document.getElementById("resultado").textContent = d.ok
          ? "Nota " + d.analise.nota + "/100 · foco efetivo " + d.analise.focoEfetivoMin +
            " min · " + (d.analise.recomendacoes[0] || "")
          : "Erro: " + d.erro;
      });
  });
  fetch("/api/demo").then(function (r) { return r.json(); }).then(function (d) {
    document.getElementById("efetivo").textContent = d.analise.focoEfetivoMin;
    document.getElementById("taxa").textContent =
      (d.analise.taxaDistracao * 100).toFixed(1).replace(".", ",") + "%";
    document.getElementById("nota").textContent = d.analise.nota;
  });
  desenhar();
</script>
</body>
</html>
`;
}
