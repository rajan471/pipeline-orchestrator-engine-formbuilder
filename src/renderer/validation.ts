import { z, type ZodTypeAny } from 'zod';

export type ErrorMessages = Partial<Record<
  'required' | 'pattern' | 'min' | 'max' | 'minLength' | 'maxLength' | 'type',
  string
>>;

/**
 * Build a Zod schema from the effective JSON-schema-ish validation bag and
 * an optional per-rule error-message override map. When a rule doesn't have
 * a custom message, Zod's default takes over.
 */
export function buildSchema(
  effective: Record<string, unknown> | undefined,
  messages?: ErrorMessages,
): ZodTypeAny {
  if (!effective) return z.any();
  const m = messages ?? {};
  switch (effective['type']) {
    case 'string': {
      let s = z.string({ invalid_type_error: m.type });
      if (typeof effective['minLength'] === 'number') {
        s = s.min(effective['minLength'], { message: m.minLength });
      }
      if (typeof effective['maxLength'] === 'number') {
        s = s.max(effective['maxLength'], { message: m.maxLength });
      }
      if (typeof effective['pattern'] === 'string') {
        s = s.regex(
          new RegExp(effective['pattern']),
          m.pattern ?? (effective['patternMessage'] as string | undefined) ?? 'invalid',
        );
      }
      return s;
    }
    case 'number': {
      let n = z.number({ invalid_type_error: m.type });
      if (typeof effective['min'] === 'number') n = n.min(effective['min'], { message: m.min });
      if (typeof effective['max'] === 'number') n = n.max(effective['max'], { message: m.max });
      return n;
    }
    case 'integer': {
      let n = z.number({ invalid_type_error: m.type }).int({ message: m.type });
      if (typeof effective['min'] === 'number') n = n.min(effective['min'], { message: m.min });
      if (typeof effective['max'] === 'number') n = n.max(effective['max'], { message: m.max });
      return n;
    }
    case 'boolean': return z.boolean({ invalid_type_error: m.type });
    case 'enum':    return z.enum(((effective['options'] as string[] | undefined) ?? []) as [string, ...string[]]);
    case 'file':    return z.any();
    default:        return z.any();
  }
}
