const OBJECTIVES = Object.freeze([
  { id: 'talk-kamala', title: 'Speak with Mohan at the tea stall', required: true },
  { id: 'talk-raghu', title: 'Speak with Ramesh at the samosa cart', required: true },
  { id: 'talk-shankar', title: 'Ask Shankar about the old well', required: true },
  { id: 'find-well-evidence', title: 'Search beneath the loose stone at the well', required: true },
  { id: 'escape-the-figure', title: 'Survive the encounter and escape the figure', required: true },
  { id: 'reach-bus-stop', title: 'Reach the village bus stop', required: true },
  { id: 'family-photo', title: 'Optional: examine the family photograph', required: false },
  { id: 'bell-rope', title: 'Optional: examine the bell rope', required: false },
  { id: 'bus-ledger', title: 'Optional: read the old bus ledger', required: false },
]);

const clone = (value) => JSON.parse(JSON.stringify(value));

/** Objective tracker driven by the existing chapter director; no duplicate story state machine. */
export class MissionSystem {
  constructor() {
    this.mission = { id: 'devgaon-investigation', title: 'The Village Remembers', description: 'Ask the residents about the sealed well, examine what the village has hidden, and survive what comes after sunset.', objectives: OBJECTIVES.map((item) => ({ ...item, complete: false })), complete: false, rewardClaimed: false };
  }
  syncFromChapter(chapter) {
    if (!chapter) return this.snapshot();
    const done = new Set();
    if (chapter.talked?.has('teaOwner')) done.add('talk-kamala');
    if (chapter.talked?.has('samosaSeller')) done.add('talk-raghu');
    if (chapter.talked?.has('villager')) done.add('talk-shankar');
    if (chapter.evidenceFound) done.add('find-well-evidence');
    if (chapter.monsterEscaped) done.add('escape-the-figure');
    if (chapter.completed) done.add('reach-bus-stop');
    for (const clue of chapter.optionalClues ?? []) if (['family-photo', 'bell-rope', 'bus-ledger'].includes(clue)) done.add(clue);
    for (const objective of this.mission.objectives) if (done.has(objective.id)) objective.complete = true;
    this.mission.complete = this.mission.objectives.filter((item) => item.required).every((item) => item.complete);
    return this.snapshot();
  }
  snapshot() { return { version: 1, mission: clone(this.mission) }; }
  restore(data) {
    if (!data || data.version !== 1 || data.mission?.id !== this.mission.id || !Array.isArray(data.mission.objectives)) return false;
    const flags = new Map(data.mission.objectives.filter((item) => item && typeof item.id === 'string').map((item) => [item.id, Boolean(item.complete)]));
    for (const objective of this.mission.objectives) objective.complete = flags.get(objective.id) ?? false;
    this.mission.complete = this.mission.objectives.filter((item) => item.required).every((item) => item.complete);
    this.mission.rewardClaimed = Boolean(data.mission.rewardClaimed && this.mission.complete);
    return true;
  }
  claimCompletionReward() {
    if (!this.mission.complete || this.mission.rewardClaimed) return null;
    this.mission.rewardClaimed = true;
    return { type: 'chapter-xp', amount: 100, label: 'Chapter milestone · 100 XP' };
  }
}

export { OBJECTIVES as DEVGAON_OBJECTIVES };
