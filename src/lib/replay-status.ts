import type { ReplayStatus, ReplayStep, ReplayTone } from "./content-source.mjs";

type Status = { text: string; tone: ReplayTone; crashed: boolean; updatedAt: number };

function resolve(value: ReplayStatus) {
  return typeof value === "string" ? { text: value, tone: "neutral" as const } : value;
}

export function getReplayStatuses(steps: ReplayStep[], position: number) {
  const statuses = new Map<string, Status>();
  const changed: string[] = [];

  for (let i = 0; i <= position; i++) {
    const step = steps[i];
    if (step.reset) statuses.clear();
    const updates = new Map(Object.entries(step.status ?? {}));
    if (step.kind === "crash") {
      const authored = updates.get(step.to);
      updates.set(step.to, { text: authored ? resolve(authored).text : "Crashed", tone: "fail" });
    }

    for (const [id, value] of updates) {
      const previous = statuses.get(id);
      const { text, tone = "neutral" } = resolve(value);
      const crashed = step.kind === "crash" && id === step.to;
      if (i === position && (text !== previous?.text || tone !== previous?.tone || crashed !== previous?.crashed)) changed.push(id);
      statuses.set(id, { text, tone, crashed, updatedAt: i });
    }
  }

  return { statuses, changed };
}
