# ADR-0009 — Modo simples e baixo estímulo

- **Status:** Aceita
- **Requisitos:** A04, A05, T12, T13, C01

## Decisão
- **Modo simples muda o layout, não só o estilo.** O tema expõe `density: 'simple' | 'standard'`.
  - "Meu dia" no modo padrão mostra a linha do tempo completa; no simples, **só a atividade atual** + "próxima".
  - Formulários dos pais no modo simples viram um assistente de um campo por tela.
  - O design system oferece as duas variações dos componentes compostos.
- **Movimento e som passam por portas:**
  - `MotionService.duration(kind)` devolve 0 quando o baixo estímulo está ligado **ou** o sistema pede movimento reduzido (`useReducedMotion`).
  - `SoundService.play(cue)` não toca nada se os sons estiverem desligados.
  - Celebrações (confete etc.) viram uma mensagem estática no baixo estímulo.

## Consequências
- ✅ Requisitos T12/T13 garantidos num lugar só e testáveis.
- ⚠️ Cada tela da criança precisa ser desenhada nas duas densidades.
