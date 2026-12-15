import { defineParameterType } from '@cucumber/cucumber';

export type UserRole = 'trader' | 'approver';

defineParameterType({
  name: 'role',
  regexp: /trader|approver/, // Only these two words will match {role}
  transformer: (s) => s as UserRole,
});

defineParameterType({
  name: 'side',
  regexp: /Buy|Sell/,
  transformer: (s) => s,
});
