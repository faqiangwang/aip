export const TASK_TRANSITIONS = {
  created: ["queued", "accepted", "cancelled", "expired"],
  queued: ["accepted", "running", "cancelled", "expired"],
  accepted: ["running", "awaiting_input", "cancelled", "expired"],
  running: ["streaming", "awaiting_input", "paused", "completed", "failed", "cancelled", "expired"],
  streaming: ["running", "completed", "failed", "cancelled", "expired"],
  awaiting_input: ["running", "cancelled", "expired"],
  paused: ["running", "cancelled", "expired"],
  completed: [],
  failed: [],
  cancelled: [],
  expired: []
};

export function canTransitionTask(from, to) {
  return Boolean(TASK_TRANSITIONS[from]?.includes(to));
}

export function transitionTask(task, nextStatus, now = new Date().toISOString()) {
  if (!canTransitionTask(task.status, nextStatus)) {
    throw new Error(`Invalid task transition: ${task.status} -> ${nextStatus}`);
  }

  return {
    ...task,
    status: nextStatus,
    updated_at: now
  };
}

