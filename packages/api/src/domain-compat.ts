// Trava de compatibilidade: os enums do contrato (gerados do back) precisam ser
// IGUAIS aos do @app/domain. Se o back ou o domain mudar um valor, o typecheck falha aqui.
import type {
  AchievementCode,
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
  Assert<Equal<Schemas['Occurrence']['status'], TaskStatus>>,
  Assert<Equal<Schemas['Task']['period'], Period>>,
  Assert<Equal<Schemas['Task']['category'], Category>>,
  Assert<Equal<Schemas['Task']['confirmationLevel'], ConfirmationLevel>>,
  Assert<Equal<Schemas['SchoolEvent']['kind'], SchoolEventKind>>,
  Assert<Equal<Schemas['Notification']['kind'], NotificationKind>>,
  Assert<Equal<Schemas['ChildProgress']['achievements'][number]['code'], AchievementCode>>,
];
