# ARA 129 · Foco & Atenção

![Demonstração do ARA 129](assets/demo.gif)

<img src="assets/logo.svg" width="120" alt="Logo do ARA 129">

> **Concentração se treina como músculo: bloco, registro, nota — e amanhã um pouco melhor.**

O ARA 129 é o agente de **foco e atenção** da família ARA: ele monta seu plano
pomodoro, registra as distrações que quebram seus blocos e transforma o
registro numa **nota de foco de 0 a 100** com recomendações práticas por tipo
de distração. Tudo roda **na sua máquina**, sem conta, sem nuvem e sem
telemetria — TypeScript com type stripping nativo do Node 22+, zero
dependências.

![Interface do ARA 129](assets/print.png)

## O que ele faz

- **Plano pomodoro determinístico** — blocos de foco com pausa curta e pausa
  longa a cada 4 ciclos, só com blocos inteiros que cabem no seu tempo.
- **Análise de sessões** — foco bruto, minutos distraídos, foco efetivo, taxa
  de distração e maior sessão.
- **Ranking de distrações** — qual tipo (celular, aba nova, barulho, pessoas…)
  mais rouba seus minutos, com dica prática para cada um.
- **Nota de foco** — 100 menos a taxa de distração e a frequência de
  interrupções; fácil de acompanhar semana a semana.
- **UI preta com lima neon** — anel de foco como herói, pílulas de sessão
  (25/50/90 min), timer simulado acelerado e registro de distrações em um
  toque, sem sair do bloco.

![Gráfico de foco efetivo por sessão](assets/grafico.svg)

## Demonstração

```bash
./bin/ara129 demo
```

Saída real da demonstração (dados fictícios fixos, offline):

```text
ARA 129 · Foco & Atenção — demonstração (dados fictícios, offline)
Data de referência: 2026-12-16

Sessões analisadas: 4
Foco bruto: 205 min · distraído: 23 min · efetivo: 182 min
Taxa de distração: 11.2% em 6 ocorrência(s)
Maior sessão: Código do projeto (90 min)
Nota de foco: 77/100
Distrações por tipo:
  - celular: 3x, 13 min
  - pessoas: 1x, 5 min
  - aba nova: 1x, 3 min
  - barulho: 1x, 2 min
Recomendações:
  * Celular em outro cômodo ou no modo não perturbe durante o bloco de foco.
  * Avise o horário do bloco e combine um sinal de 'não interrompa'.
  * Feche as abas fora da tarefa e anote a curiosidade num papel para depois.

Plano pomodoro para 180 min disponíveis:
  000 min  FOCO (25 min)
  025 min  pausa (5 min)
  030 min  FOCO (25 min)
  055 min  pausa (5 min)
  060 min  FOCO (25 min)
  085 min  pausa (5 min)
  090 min  FOCO (25 min)
  115 min  PAUSA LONGA (15 min)
  130 min  FOCO (25 min)
Total: 5 bloco(s) de foco, 125 min de foco, sobra de 25 min.
```

## Como rodar

Pré-requisito: Node.js 22 ou mais novo. Nada para instalar.

```bash
./bin/ara129 serve          # UI + API em http://127.0.0.1:1290
./bin/ara129 analisar exemplo/sessoes.json
./bin/ara129 planejar 180   # plano pomodoro para 3 horas disponíveis
./bin/ara129 grafico > assets/grafico.svg
make check                  # testes + gráfico byte a byte + demo + exemplo
```

## Formato das sessões

```json
{
  "sessoes": [
    { "tarefa": "Relatório trimestral", "focoMin": 50,
      "distracoes": [ { "tipo": "celular", "minutos": 4 } ] }
  ]
}
```

`focoMin` é o tempo total do bloco; cada distração registra tipo e minutos
perdidos. A soma das distrações não pode passar do bloco — o agente avisa.

## API local

Servidor só em `127.0.0.1:1290`:

| Rota | Método | O que faz |
| --- | --- | --- |
| `/` | GET | Interface web |
| `/api/health` | GET | `{"ok":true,"agente":"ara129","porta":1290}` |
| `/api/demo` | GET | Demonstração completa em JSON |
| `/api/analisar` | POST | Analisa `{"sessoes":[...]}` e devolve a nota |
| `/api/planejar` | POST | Plano pomodoro para `{"disponivelMin":180}` |

## Testes

```bash
node --test tests/*.test.ts   # ou: make test
```

Cobrem o núcleo (nota, ranking, validações, plano), a demo e o gráfico
determinísticos, a CLI e o servidor (health/demo/POST/página/erros).

## Privacidade

Local e privado por desenho: o servidor escuta apenas em `127.0.0.1`, não há
CDN, fonte externa, telemetria nem qualquer chamada de rede. Suas sessões
ficam nos seus arquivos.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
