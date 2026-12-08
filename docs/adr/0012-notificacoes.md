# ADR-0012 — Notificações por porta e resumo diário

- **Status:** Aceita
- **Requisitos:** P08, C04, C07, D1, D6

## Decisão
- Porta `NotificationService` com adaptadores:
  - **Celular:** `expo-notifications` (push).
  - **Web:** caixa de entrada no app + badge (push na Web é limitado e inconsistente).
- **"Preciso de ajuda" (C07):** cria um `HelpRequest`; os responsáveis recebem na hora (Realtime + push), com texto neutro ("Ana pediu ajuda em *Arrumar a mochila*"). Não altera pontos nem estado punitivo.
- **Alertas úteis (P08):** em vez de várias notificações, um **resumo diário** (pg_cron → Edge Function `daily-digest`): pendências de aprovação, eventos escolares das próximas 48 h, pedidos de ajuda sem resposta.
- **Modo foco (C04):** enquanto dura, a porta de notificações do **próprio app** fica silenciada e a tela entra em tela cheia, com o temporizador visual.

## Limitação assumida
Nenhum app consegue bloquear as notificações **do sistema operacional** (ou de outros
apps) sem permissões especiais. Vamos sugerir ativar o "Não perturbe"/"Foco" do aparelho
e explicar isso no vídeo como decisão consciente.
