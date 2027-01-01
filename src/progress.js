export function timeSeconds(value) {
  const match = /^(\d+):([0-5]\d)$/.exec(String(value));
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export function progressDone(activity, value) {
  if (activity.evaluator === 'checklist') return activity.items?.length > 0 && activity.items.every((_, index) => value?.includes(index));
  if (activity.evaluator !== 'numeric' && activity.evaluator !== 'timer') return Boolean(value);
  if (value === '' || value == null) return false;
  const amount = activity.evaluator === 'timer' ? timeSeconds(value) : Number(value);
  if (amount === null || !Number.isFinite(amount) || amount < 0) return false;
  if (activity.operator === 'any') return true;
  const goal = activity.evaluator === 'timer' ? timeSeconds(activity.goal) : Number(activity.goal);
  if (goal === null || !Number.isFinite(goal)) return false;
  if (activity.operator === 'lessThan') return amount < goal;
  if (activity.operator === 'exactly') return amount === goal;
  return amount >= goal;
}
