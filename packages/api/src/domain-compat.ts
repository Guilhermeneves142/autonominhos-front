// Compatibility lock: the contract's enums (generated from the back) must be
// EQUAL to those in @app/domain. If the back or the domain changes a value, the typecheck fails here.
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
  Assert<Equal<Schemas['Occurrence']['status'], TaskStatus>>,
  Assert<Equal<Schemas['Task']['period'], Period>>,
  Assert<Equal<Schemas['Task']['category'], Category>>,
  Assert<Equal<Schemas['Task']['confirmationLevel'], ConfirmationLevel>>,
  // The school and notifications modules add theirs when they exist:
  //   Assert<Equal<Schemas['SchoolEvent']['kind'], SchoolEventKind>>,
  //   Assert<Equal<Schemas['Notification']['kind'], NotificationKind>>,
];

export type _Unused = SchoolEventKind | NotificationKind;
