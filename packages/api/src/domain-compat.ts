// Trava de compatibilidade: os enums do contrato (gerados do back) precisam ser
// IGUAIS aos do @app/domain. Se o back ou o domain mudar um valor, o typecheck falha aqui.
import type {
  Category,
  ConfirmationLevel,
  NotificationKind,
  Period,
  SchoolEventKind,
  TaskStatus,
} from '@app/domain';
import type { Schemas } from './client';

type Equal<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Assert<T extends true> = T;

export type ContractMatchesDomain = [
  Assert<Equal<Schemas['Ocorrencia']['status'], TaskStatus>>,
  Assert<Equal<Schemas['Tarefa']['period'], Period>>,
  Assert<Equal<Schemas['Tarefa']['category'], Category>>,
  Assert<Equal<Schemas['Tarefa']['confirmationLevel'], ConfirmationLevel>>,
  // Os módulos de escola e notificações acrescentam as suas quando existirem:
  //   Assert<Equal<Schemas['EventoEscolar']['kind'], SchoolEventKind>>,
  //   Assert<Equal<Schemas['Notificacao']['kind'], NotificationKind>>,
];

export type _Unused = SchoolEventKind | NotificationKind;
