/**
 * Owner-directed eight-mission Devgaon campaign.
 * The 46-night chronology and arrival on the 47th night are owner-supplied.
 * The final origin of the rain remains deliberately unresolved until the story bible is approved.
 */
const CAMPAIGN = Object.freeze([
  {
    id: 'return-to-devgaon', number: 1, title: 'Return to Devgaon',
    description: 'Arrive at the village as the 47th supernatural night approaches. The driver will not take you farther.',
    objectives: [
      { id: 'opening-arrival', title: 'Arrive at Devgaon', event: 'opening-complete' },
      { id: 'warning-note', title: 'Read the warning: GHAR MAT AANA', event: 'clue:ghar-mat-aana' },
    ],
  },
  {
    id: 'the-quiet-village', number: 2, title: 'The Quiet Village',
    description: 'Spend time among the residents. Their ordinary routines conceal different fragments of the village story.',
    objectives: [
      { id: 'meet-raghunath', title: 'Ask Raghunath Kaka about the old monsoons', event: 'npc:raghunath' },
      { id: 'talk-mohan', title: 'Speak with Mohan at the tea stall', event: 'npc:mohan' },
      { id: 'talk-ramesh', title: 'Speak with Ramesh at the samosa cart', event: 'npc:ramesh' },
      { id: 'talk-shankar', title: 'Ask Shankar about the temple bell', event: 'npc:shankar' },
    ],
  },
  {
    id: 'after-sunset', number: 3, title: 'After Sunset',
    description: 'Notice how the village changes as daylight disappears. Stay alert to sounds that have no clear source.',
    objectives: [
      { id: 'sunset-falls', title: 'Remain in Devgaon until sunset', event: 'phase:sunset' },
      { id: 'night-rain', title: 'Witness the first supernatural rain', event: 'phase:night' },
      { id: 'first-sign', title: 'Notice the temple bell or another unexplained sign', event: 'horror:first-sign' },
    ],
  },
  {
    id: 'the-first-disappearance', number: 4, title: 'The First Disappearance',
    description: 'Investigate the sealed well, discover what was left beneath its stones, and survive the thing that emerges.',
    objectives: [
      { id: 'well-evidence', title: 'Find the evidence beneath the sealed well', event: 'clue:well-anklet' },
      { id: 'see-the-rain-bound', title: 'Witness the presence at the well', event: 'monster:seen' },
      { id: 'escape-the-rain-bound', title: 'Break the creature’s pursuit', event: 'monster:escaped' },
    ],
  },
  {
    id: 'the-forgotten-path', number: 5, title: 'The Forgotten Path',
    description: 'Follow the old trail beyond the village. Search the forbidden forest for a sign that links the village to the temple.',
    objectives: [
      { id: 'enter-forest', title: 'Reach the forbidden forest', event: 'region:forbidden-forest' },
      { id: 'forest-trace', title: 'Examine the old forest marker', event: 'clue:forest-trace' },
    ],
  },
  {
    id: 'beneath-the-temple', number: 6, title: 'Beneath the Temple',
    description: 'Reach the ancient temple, examine its weathered inscriptions and descend into the connected underground passages.',
    objectives: [
      { id: 'reach-temple', title: 'Find the ancient temple complex', event: 'region:ancient-temple' },
      { id: 'descend', title: 'Descend beneath the temple', event: 'layer:underground' },
      { id: 'temple-inscription', title: 'Read the sealed-temple inscription', event: 'clue:temple-inscription' },
    ],
  },
  {
    id: 'the-truth-of-46-nights', number: 7, title: 'The Truth of 46 Nights',
    description: 'Compare the underground records with Meera’s account. The register counts forty-six nights; the next entry is not yet written.',
    objectives: [
      { id: 'register-46', title: 'Read the register of forty-six nights', event: 'clue:46-night-register' },
      { id: 'entry-47', title: 'Find the unfinished forty-seventh entry', event: 'clue:47th-night-message' },
      { id: 'speak-meera', title: 'Ask Meera what she kept from the village', event: 'npc:meera' },
    ],
  },
  {
    id: 'the-47th-night', number: 8, title: 'The 47th Night',
    description: 'Return to the sealed well, face the Rain-Bound once more and reach the village gate before the rain gives way to dawn.',
    objectives: [
      { id: 'begin-final-encounter', title: 'Call the presence back to the sealed well', event: 'final:started' },
      { id: 'survive-final-encounter', title: 'Survive the final pursuit', event: 'final:escaped' },
      { id: 'leave-devgaon', title: 'Reach the bus stop after the encounter', event: 'chapter:completed' },
    ],
  },
]);

const clone = (value) => JSON.parse(JSON.stringify(value));
const TRACKED_EVENTS = new Set(CAMPAIGN.flatMap((mission) => mission.objectives.map((objective) => objective.event)));
const CINEMATIC_IDS = ['opening', 'first-supernatural-incident', 'first-monster-reveal', 'meera-revelation', 'temple-discovery', 'final-confrontation', 'ending', 'sidequest-resolution', 'sidequest-discovery', 'ending-forgotten', 'ending-truth', 'ending-revelation'];
const CHARACTER_INTROS = Object.freeze({
  'CHAR-CARRY': { en: 'The road is quiet. Too quiet for a place with so many people.', hi: 'सड़क कुछ ज़्यादा ही शांत है। इतने लोगों वाले गाँव में इतनी ख़ामोशी ठीक नहीं।' },
  'CHAR-TECHNO': { en: 'That bell has no moving parts. So why did it ring?', hi: 'इस घंटी का कोई हिस्सा हिल नहीं रहा। फिर आवाज़ कैसे आई?' },
  'CHAR-FLEET': { en: 'I should remember the route back. Something tells me I may need it.', hi: 'वापसी का रास्ता याद रखना होगा। लगता है इसकी ज़रूरत पड़ेगी।' },
  'CHAR-MYTHO': { en: 'A warning before I even arrive. That is never a good sign.', hi: 'पहुँचने से पहले ही चेतावनी। यह अच्छा संकेत नहीं है।' },
  'CHAR-BBS': { en: 'Keep your voice down. Let the village tell its own story.', hi: 'आवाज़ धीमी रखो। गाँव को अपनी कहानी खुद बताने दो।' },
  'CHAR-AJJU-BHAI': { en: 'I came for answers. I am not leaving without them.', hi: 'मैं जवाब ढूँढ़ने आया हूँ। बिना जवाब मिले नहीं लौटूँगा।' },
  'CHAR-LIVE-INSAAN': { en: 'Everyone is looking at me like they know something. Time to ask nicely.', hi: 'सब ऐसे देख रहे हैं जैसे कुछ जानते हों। चलो, आराम से पूछते हैं।' },
  'CHAR-SMARTY': { en: 'The mud is fresh beside the old road. Someone came through after the rain.', hi: 'पुरानी सड़क के पास कीचड़ ताज़ा है। बारिश के बाद कोई यहाँ से गुज़रा है।' },
});
const validEvent = (value) => typeof value === 'string' && TRACKED_EVENTS.has(value);

export class MainCampaignDirector {
  constructor(savedState = null) {
    this.events = new Set();
    this.playedCinematics = new Set();
    this.openingCompleted = false;
    this.activeIndex = 0;
    this.complete = false;
    this.revision = 0;
    this.lastTransition = null;
    if (savedState) this.restore(savedState);
  }

  get currentMission() { return CAMPAIGN[this.activeIndex] ?? null; }
  get currentMissionId() { return this.currentMission?.id ?? null; }
  get isComplete() { return this.complete; }
  isMissionActive(id) { return this.currentMissionId === id; }
  has(eventId) { return this.events.has(eventId); }

  recordEvent(eventId) {
    if (!validEvent(eventId)) return { accepted: false, changed: false, missionChanged: false, complete: this.complete };
    if (this.events.has(eventId)) return { accepted: true, changed: false, missionChanged: false, complete: this.complete };
    this.events.add(eventId);
    if (eventId === 'opening-complete') this.openingCompleted = true;
    this.revision += 1;
    const previousIndex = this.activeIndex;
    this.#advance();
    const missionChanged = this.activeIndex !== previousIndex;
    this.lastTransition = missionChanged ? { from: previousIndex, to: this.activeIndex, eventId } : this.lastTransition;
    return { accepted: true, changed: true, missionChanged, complete: this.complete, mission: this.currentMission ? this.snapshot().mission : null };
  }

  recordCinematicPlayed(id) {
    if (!CINEMATIC_IDS.includes(id)) return false;
    if (this.playedCinematics.has(id)) return false;
    this.playedCinematics.add(id);
    this.revision += 1;
    return true;
  }

  wasCinematicPlayed(id) { return this.playedCinematics.has(id); }

  introForCharacter(characterId, language = 'en') { const locale = language === 'hi' ? 'hi' : 'en'; return CHARACTER_INTROS[characterId]?.[locale] ?? CHARACTER_INTROS['CHAR-CARRY'][locale]; }
  trackedEvents() { return [...TRACKED_EVENTS]; }

  #advance() {
    while (this.activeIndex < CAMPAIGN.length) {
      const mission = CAMPAIGN[this.activeIndex];
      if (!mission.objectives.every((objective) => this.events.has(objective.event))) break;
      this.activeIndex += 1;
    }
    this.complete = this.activeIndex >= CAMPAIGN.length;
  }

  canCompleteAtGate() {
    return this.isMissionActive('the-47th-night') && this.has('final:escaped');
  }

  dialogueFor(npcId, language = 'en') {
    const lines = {
      raghunath: {
        afterWell: { en: 'Forty-six nights were written down. I stopped counting when the village stopped asking who was missing.', hi: 'छियालीस रातें लिखी गई थीं। जब गाँव ने पूछना छोड़ दिया कि कौन ग़ायब है, मैंने गिनना भी छोड़ दिया।' },
      },
      mohan: {
        afterNight: { en: 'I kept the kettle on after the first bell. Nobody came for tea, but every glass was wet by morning.', hi: 'पहली घंटी के बाद भी केतली चढ़ी रही। चाय पीने कोई नहीं आया, मगर सुबह हर गिलास गीला था।' },
      },
      meera: {
        afterRegister: { en: 'The register has forty-six entries. I was told the next name would arrive with the rain. I never believed it until tonight.', hi: 'रजिस्टर में छियालीस नाम हैं। मुझसे कहा गया था कि अगला नाम बारिश के साथ आएगा। आज रात तक मैंने यक़ीन नहीं किया।' },
      },
      bhola: {
        afterArrival: { en: 'I brought you as far as the last turn. My mirror showed someone sitting behind you, but the seat was empty when I looked back.', hi: 'मैं तुम्हें आख़िरी मोड़ तक लाया था। आईने में तुम्हारे पीछे कोई बैठा था, लेकिन पीछे देखा तो सीट खाली थी।' },
      },
      pappu: {
        afterSunset: { en: 'The school bell rang after the children had gone home. Sita checked the gate twice. Nobody was inside.', hi: 'बच्चों के घर जाने के बाद स्कूल की घंटी बजी। सीता ने दरवाज़ा दो बार देखा। अंदर कोई नहीं था।' },
      },
      sita: {
        afterFirstSign: { en: 'The attendance book has a line for a child who was never enrolled. The same handwriting appears beside every monsoon date.', hi: 'हाज़िरी की किताब में ऐसे बच्चे का नाम है जिसका कभी दाख़िला ही नहीं हुआ। हर बरसात की तारीख़ के पास वही लिखावट है।' },
      },
      shankar: {
        afterNight: { en: 'I tied the well bell myself. The temple bell is separate. Tonight I heard both, one after the other.', hi: 'कुएँ की घंटी मैंने खुद बाँधी थी। मंदिर की घंटी अलग है। आज रात दोनों की आवाज़ एक के बाद एक सुनी।' },
      },
      gopal: {
        afterForestTrace: { en: 'Those prints do not lead into the forest. They begin there, facing the fields, as if something walked out of the trees.', hi: 'वे निशान जंगल के भीतर नहीं जाते। वे वहीं से शुरू होते हैं और खेतों की ओर आते हैं, जैसे कोई पेड़ों से बाहर निकला हो।' },
      },
      kamla: {
        afterRegister: { en: 'Meera asked me to keep a parcel dry. It held a school photograph and a brass key. I never saw the key again.', hi: 'मीरा ने एक पार्सल सूखा रखने को दिया था। उसमें स्कूल की तस्वीर और पीतल की चाबी थी। फिर वह चाबी कभी नहीं देखी।' },
      },
      chhotu: {
        afterTempleInscription: { en: 'There is another portrait behind my mirror. The faces are scratched away, but the date matches the temple stone.', hi: 'मेरे आईने के पीछे एक और तस्वीर है। चेहरों को खुरच दिया गया है, पर तारीख़ मंदिर के पत्थर वाली ही है।' },
      },
    };
    let entry = null;
    if (npcId === 'raghunath' && this.has('clue:well-anklet')) entry = lines.raghunath.afterWell;
    if (npcId === 'mohan' && this.has('phase:night')) entry = lines.mohan.afterNight;
    if (npcId === 'meera' && this.has('clue:46-night-register')) entry = lines.meera.afterRegister;
    if (npcId === 'bhola' && this.has('opening-complete')) entry = lines.bhola.afterArrival;
    if (npcId === 'pappu' && this.has('phase:sunset')) entry = lines.pappu.afterSunset;
    if (npcId === 'sita' && this.has('horror:first-sign')) entry = lines.sita.afterFirstSign;
    if (npcId === 'shankar' && this.has('phase:night')) entry = lines.shankar.afterNight;
    if (npcId === 'gopal' && this.has('clue:forest-trace')) entry = lines.gopal.afterForestTrace;
    if (npcId === 'kamla' && this.has('clue:46-night-register')) entry = lines.kamla.afterRegister;
    if (npcId === 'chhotu' && this.has('clue:temple-inscription')) entry = lines.chhotu.afterTempleInscription;
    return entry?.[language] ?? null;
  }

  snapshot() {
    const current = this.currentMission;
    const mission = current ? {
      id: current.id, number: current.number, title: current.title, description: current.description,
      objectives: current.objectives.map((objective) => ({ id: objective.id, title: objective.title, required: true, complete: this.events.has(objective.event) })),
      complete: false, rewardClaimed: false,
    } : { id: 'main-campaign-complete', number: 8, title: 'The 47th Night', description: 'Devgaon waits for the first light.', objectives: [], complete: true, rewardClaimed: true };
    return {
      version: 1, campaignId: 'devgaon-47th-night', activeMissionIndex: this.activeIndex,
      currentMissionId: current?.id ?? null, completedCount: this.activeIndex, totalCount: CAMPAIGN.length,
      complete: this.complete, openingCompleted: this.openingCompleted,
      mission, missions: CAMPAIGN.map((item, index) => ({ id: item.id, number: item.number, title: item.title, complete: index < this.activeIndex, active: index === this.activeIndex })),
      eventCount: this.events.size,
    };
  }

  serialize() {
    return {
      version: 1, campaignId: 'devgaon-47th-night', events: [...this.events], playedCinematics: [...this.playedCinematics],
      openingCompleted: this.openingCompleted, revision: this.revision,
    };
  }

  restore(data) {
    if (!data || data.version !== 1 || data.campaignId !== 'devgaon-47th-night' || !Array.isArray(data.events)) return false;
    const nextEvents = data.events.filter((event) => TRACKED_EVENTS.has(event));
    this.events = new Set(nextEvents);
    this.playedCinematics = new Set(Array.isArray(data.playedCinematics) ? data.playedCinematics.filter((id) => CINEMATIC_IDS.includes(id)) : []);
    this.openingCompleted = this.events.has('opening-complete') || Boolean(data.openingCompleted);
    this.revision = Number.isSafeInteger(data.revision) && data.revision >= 0 ? data.revision : 0;
    this.activeIndex = 0; this.complete = false; this.#advance();
    return true;
  }

  static catalog() { return clone(CAMPAIGN); }
}
