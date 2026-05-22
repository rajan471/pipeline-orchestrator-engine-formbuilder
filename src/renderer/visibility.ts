export function isVisible(
  rule: { field: string; op: 'eq' | 'neq' | 'in' | 'not in' | 'exists'; value?: unknown } | undefined,
  values: Record<string, unknown>,
): boolean {
  if (!rule) return true;
  const lhs = values[rule.field];
  switch (rule.op) {
    case 'eq':     return lhs === rule.value;
    case 'neq':    return lhs !== rule.value;
    case 'in':     return Array.isArray(rule.value) && rule.value.includes(lhs as never);
    case 'not in': return Array.isArray(rule.value) && !rule.value.includes(lhs as never);
    case 'exists': return lhs !== undefined && lhs !== null && lhs !== '';
    default:       return true;
  }
}
