const DIALOGUE = Object.freeze({
  samosaSeller: {
    speaker: 'RAGHU · SAMOSA SELLER',
    lines: [
      'Hot samosas. Fresh from the kadai. The buses stopped early today.',
      'You are going to the old well? Take the main road. The fields are flooded.',
      'I heard anklets under the stone cover. There was nobody standing there.'
    ]
  },
  teaOwner: {
    speaker: 'KAMALA · TEA STALL',
    lines: [
      'One cutting chai? Sit a moment. The rain has been late this year.',
      'The bell at the old well rang last night. That well has been sealed for twenty years.',
      'My husband sealed it. He came home with wet footprints on the ceiling.'
    ]
  },
  villager: {
    speaker: 'SHANKAR · VILLAGER',
    lines: [
      'Do not go past the banyan after sunset. Even the dogs turn back.',
      'A girl went missing here in the monsoon of 1998. They found only one anklet.',
      'When the rain starts, do not answer anyone who calls you from the dark.'
    ]
  }
});

/** Small chapter state machine. Content flags are explicit so interactions remain testable. */
export class VillageChapterDirector {
  constructor({ sunsetAfter = 540, fallbackSunsetAfter = 600, sunsetHold = 240, nightRevealAfter = 22 } = {}) {
    this.timings = { sunsetAfter, fallbackSunsetAfter, sunsetHold, nightRevealAfter };
    this.elapsed = 0; this.phaseElapsed = 0; this.phase = 'day';
    this.talked = new Set(); this.dialogueCounts = new Map(); this.inventory = new Set();
    this.evidenceFound = false; this.evidenceElapsed = 0; this.optionalClues = new Set();
    this.playerHidden = false; this.monsterReleased = false; this.monsterSeen = false;
    this.monsterEscaped = false; this.completed = false; this.caughtCount = 0;
    this.events = [];
  }

  update(delta) {
    if (!Number.isFinite(delta) || delta < 0) throw new RangeError('Chapter delta must be a non-negative finite number.');
    if (this.completed) return [];
    this.elapsed += delta; this.phaseElapsed += delta; this.events = [];
    if (this.phase === 'day' && ((this.elapsed >= this.timings.sunsetAfter && this.talked.size >= 3) || this.elapsed >= this.timings.fallbackSunsetAfter)) {
      this.setPhase('sunset', 'The light softens. Shopkeepers begin pulling in their shutters.');
    }
    if (this.phase === 'sunset' && this.evidenceFound) {
      this.evidenceElapsed += delta;
      if (this.evidenceElapsed >= this.timings.sunsetHold) this.setPhase('storm', 'The first drop strikes the well cover. Then the whole sky opens.');
    }
    if (this.phase === 'storm' && this.phaseElapsed >= this.timings.nightRevealAfter) {
      this.monsterReleased = true;
      this.setPhase('night', 'Something has climbed out of the well. Do not let it corner you.');
      this.events.push({ type: 'monster-released' });
    }
    return [...this.events];
  }

  setPhase(phase, message) {
    const previous = this.phase; this.phase = phase; this.phaseElapsed = 0;
    this.events.push({ type: 'phase', previous, phase, message });
  }

  talkTo(npcId) {
    const entry = DIALOGUE[npcId];
    if (!entry) throw new RangeError(`Unknown village NPC: ${npcId}`);
    const count = this.dialogueCounts.get(npcId) ?? 0;
    this.dialogueCounts.set(npcId, count + 1); this.talked.add(npcId);
    const line = entry.lines[Math.min(count, entry.lines.length - 1)];
    return { speaker: entry.speaker, text: line, objective: this.objective };
  }

  purchase(itemId) {
    const item = String(itemId);
    if (this.inventory.has(item)) return { ok: false, text: `You already have ${item}.` };
    this.inventory.add(item);
    return { ok: true, text: item === 'cutting-chai' ? 'Kamala pours a small glass of sweet, strong chai.' : 'Raghu wraps two hot samosas in yesterday’s newspaper.' };
  }

  inspectOptionalClue(clueId) {
    if (this.optionalClues.has(clueId)) return { text: 'You have already examined this.' };
    this.optionalClues.add(clueId);
    const clues = {
      'family-photo': 'A family photograph dated July 1998. The girl wears one anklet. Someone has scratched out the faces of the adults.',
      'bell-rope': 'The rope is dry, but the iron bell above it is dripping. Its clapper is tied in place.',
      'bus-ledger': 'The bus ledger lists the last passenger as “one adult, no shadow”. The entry is dated tomorrow.'
    };
    return { text: clues[clueId] ?? 'A small detail feels wrong, though you cannot explain why.' };
  }

  canInspectEvidence() { return this.phase === 'sunset' && this.talked.size >= 3 && !this.evidenceFound; }
  findEvidence() {
    if (!this.canInspectEvidence()) return { ok: false, text: 'The sealed well is still quiet. Ask around and wait for the sun to fall.' };
    this.evidenceFound = true; this.evidenceElapsed = 0;
    return { ok: true, speaker: 'EVIDENCE · OLD WELL', text: 'Beneath the loose stone is a brass anklet and a photograph. The photograph shows you standing here—in the same clothes. Its date is 17 July 1998.', objective: 'Get away from the well. Find somewhere to hide.' };
  }

  setHidden(hidden) { this.playerHidden = Boolean(hidden); }
  markMonsterSeen() { this.monsterSeen = true; }
  markMonsterEscaped() { if (this.monsterSeen) this.monsterEscaped = true; }
  recordCaught() { this.caughtCount += 1; this.playerHidden = false; }

  completeAtVillageGate() {
    if (!this.evidenceFound || !this.monsterSeen || !this.monsterEscaped) return { ok: false, text: 'The road out is not safe yet. You need to survive what came from the well.' };
    this.completed = true; this.phase = 'ending';
    return {
      ok: true,
      speaker: 'THE LAST MONSOON · REVELATION',
      text: 'At the bus stop, you turn over the photograph. On its back, in your handwriting: “I came back to close it. If you are reading this, I failed.” Behind your reflection in the glass, a second figure is already seated on the bus. The destination board changes to YOUR HOME.',
      objective: 'CHAPTER COMPLETE · THE MONSOON HAS ONLY JUST BEGUN'
    };
  }

  get objective() {
    if (this.completed) return 'Chapter complete';
    if (this.phase === 'day') return 'Visit the tea stall and samosa cart. Ask the villagers about the old well.';
    if (this.phase === 'sunset') return this.evidenceFound ? 'Check the bell rope and old bus ledger before the storm arrives.' : 'Follow the rumours to the sealed well beneath the banyan.';
    if (this.phase === 'storm') return 'The well has opened. Find cover before it sees you.';
    if (this.phase === 'night' && !this.monsterEscaped) return 'Hide or get back to the village gate. Do not let it reach you.';
    if (this.phase === 'night') return 'Reach the village gate and escape.';
    return 'Chapter complete';
  }
  snapshot() {
    return {
      version: 1, elapsed: this.elapsed, phaseElapsed: this.phaseElapsed, evidenceElapsed: this.evidenceElapsed, phase: this.phase,
      talked: [...this.talked], dialogueCounts: [...this.dialogueCounts], inventory: [...this.inventory], evidenceFound: this.evidenceFound,
      optionalClues: [...this.optionalClues], monsterReleased: this.monsterReleased, monsterSeen: this.monsterSeen,
      monsterEscaped: this.monsterEscaped, playerHidden: this.playerHidden, completed: this.completed, caughtCount: this.caughtCount,
    };
  }

  restore(data) {
    if (!data || data.version !== 1 || !['day', 'sunset', 'storm', 'night', 'ending'].includes(data.phase)) return false;
    const finite = (value, fallback = 0) => Number.isFinite(value) && value >= 0 ? value : fallback;
    this.elapsed = finite(data.elapsed);
    this.phaseElapsed = finite(data.phaseElapsed);
    this.evidenceElapsed = finite(data.evidenceElapsed);
    this.phase = data.completed ? 'ending' : data.phase;
    this.talked = new Set((Array.isArray(data.talked) ? data.talked : []).filter((id) => ['teaOwner', 'samosaSeller', 'villager'].includes(id)));
    this.dialogueCounts = new Map((Array.isArray(data.dialogueCounts) ? data.dialogueCounts : []).filter((entry) => Array.isArray(entry) && ['teaOwner', 'samosaSeller', 'villager'].includes(entry[0]) && Number.isInteger(entry[1]) && entry[1] >= 0));
    this.inventory = new Set((Array.isArray(data.inventory) ? data.inventory : []).filter((id) => typeof id === 'string' && id.length <= 80));
    this.evidenceFound = Boolean(data.evidenceFound);
    this.optionalClues = new Set((Array.isArray(data.optionalClues) ? data.optionalClues : []).filter((id) => ['family-photo', 'bell-rope', 'bus-ledger'].includes(id)));
    this.monsterReleased = Boolean(data.monsterReleased || ['night', 'ending'].includes(this.phase));
    this.monsterSeen = Boolean(data.monsterSeen);
    this.monsterEscaped = Boolean(data.monsterEscaped);
    this.playerHidden = false;
    this.completed = Boolean(data.completed);
    this.caughtCount = Math.floor(finite(data.caughtCount));
    this.events = [];
    return true;
  }
}
