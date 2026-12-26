// Conversa por turnos sobre HTTP (ou qualquer canal sem "pausa"): a confirmação por voz vira um desvio.
// say() devolve a resposta OU um pedido de confirmação; se vier confirmação, answer(true|false) retoma o mesmo turno.
import type { TurnResult, VoiceAgent, VoiceIO } from './agent';
import { parseYesNo } from './client';

export type Outcome =
  | ({ type: 'reply' } & TurnResult)
  | { type: 'confirm'; question: string }
  | { type: 'error'; message: string };

export class Conversation {
  readonly agent: VoiceAgent;
  private emit: ((o: Outcome) => void) | null = null;
  private answerPending: ((ok: boolean) => void) | null = null;
  private busy = false;

  constructor(makeAgent: (io: VoiceIO) => VoiceAgent) {
    this.agent = makeAgent({
      say: async () => {},
      confirm: (question) =>
        new Promise<boolean>((resolve) => {
          this.answerPending = resolve;
          this.emit?.({ type: 'confirm', question });
        }),
    });
  }

  async say(text: string): Promise<Outcome> {
    if (this.waitingConfirmation) {
      const yes = parseYesNo(text);
      if (yes !== null) return this.answer(yes); // digitou "sim" em vez de tocar no botão
      while (this.waitingConfirmation) await this.answer(false); // mudou de assunto: o que esperava não acontece
    }
    if (this.busy) return Promise.resolve({ type: 'error', message: 'Ainda estou terminando o pedido anterior.' });
    this.busy = true;
    const outcome = this.waitOutcome();
    this.agent.turnDetailed(text).then(
      (r) => this.finish({ type: 'reply', ...r }),
      (e: unknown) => this.finish({ type: 'error', message: e instanceof Error ? e.message : String(e) }),
    );
    return outcome;
  }

  answer(ok: boolean): Promise<Outcome> {
    if (!this.answerPending) return Promise.resolve({ type: 'error', message: 'Não há nada esperando confirmação.' });
    const outcome = this.waitOutcome();
    const resolve = this.answerPending;
    this.answerPending = null;
    resolve(ok);
    return outcome;
  }

  get waitingConfirmation(): boolean {
    return this.answerPending !== null;
  }

  private waitOutcome(): Promise<Outcome> {
    return new Promise((resolve) => {
      this.emit = resolve;
    });
  }

  private finish(o: Outcome) {
    this.busy = false;
    this.emit?.(o);
  }
}
