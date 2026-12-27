const QUESTS = Object.freeze([
  {
    id: 'rameshs-last-samosa', title: "Ramesh's Last Samosa", giver: 'Ramesh',
    description: 'Trace the missing supplier and find out why the final delivery never reached the stall.',
    startEvents: ['npc:ramesh'], location: { id: 'samosa-delivery-route', name: 'Old delivery route', x: 24, z: -60 },
    objectives: [
      { id: 'route', title: 'Follow the delivery route', event: 'side:ramesh:route' },
      { id: 'parcel', title: 'Find the sealed delivery parcel', event: 'side:ramesh:parcel', locationId: 'old-delivery-cache' },
      { id: 'report', title: 'Return to Ramesh with the parcel', event: 'npc:ramesh' },
    ],
    reward: { rupees: 35, items: ['sealed-parcel'], clue: { id: 'ramesh-supplier-note', title: 'Supplier delivery note', description: 'The supplier left the last parcel on the old route after hearing a second set of footsteps matching his own. The note asks Ramesh not to wait after sunset.', type: 'document', source: 'Old delivery route' } },
    cinematic: 'sidequest-resolution',
  },
  {
    id: 'missing-child', title: 'The Missing Child', giver: 'Sita',
    description: 'Follow a family’s account and the small signs left along the residential edge. Find the child safely.',
    startEvents: ['npc:sita'], location: { id: 'residential-family-courtyard', name: 'Residential family courtyard', x: -330, z: -70 },
    objectives: [
      { id: 'family', title: 'Listen to the family near the outskirts', event: 'side:child:family' },
      { id: 'footprints', title: 'Follow the small footprints and dropped toy', event: 'side:child:footprints', locationId: 'child-footprint-trail' },
      { id: 'shelter', title: 'Find the child in the dry pump shelter', event: 'side:child:shelter', locationId: 'dry-pump-shelter' },
      { id: 'report', title: 'Tell Sita the child is safe', event: 'npc:sita' },
    ],
    reward: { rupees: 50, items: ['child-drawing'], clue: { id: 'child-drawing', title: 'A child’s drawing', description: 'A drawing shows the child waiting inside the dry pump shelter while the storm passed. The family has been reunited; the child is safe.', type: 'evidence', source: 'Residential outskirts' } },
    cinematic: 'sidequest-resolution',
  },
  {
    id: 'abandoned-auto', title: 'The Abandoned Auto', giver: 'Bhola',
    description: 'Search Bhola’s old auto, follow its final route and listen for the passenger after dark.',
    startEvents: ['npc:bhola'], location: { id: 'forest-road-auto', name: 'Abandoned auto on the forest road', x: 300, z: 275 },
    objectives: [
      { id: 'inspect', title: 'Examine the abandoned auto', event: 'side:auto:inspect' },
      { id: 'route', title: 'Follow the route slip to the forest bend', event: 'side:auto:route', locationId: 'forest-auto-bend' },
      { id: 'voice', title: 'Return at night and listen for the passenger', event: 'side:auto:night-voice' },
      { id: 'report', title: 'Tell Bhola what the auto carried', event: 'npc:bhola' },
    ],
    reward: { rupees: 60, items: ['auto-key'], clue: { id: 'auto-passenger-ticket', title: 'Passenger ticket from the auto', description: 'The ticket is dated for a journey that never appears in the bus ledger. A second seat was occupied, but the passenger field is blank.', type: 'document', source: 'Forest road auto' } },
    cinematic: 'sidequest-discovery',
  },
  {
    id: 'forgotten-well', title: 'The Forgotten Well', giver: 'Shankar',
    description: 'Listen to the old folklore and inspect the offerings and stonework around the forgotten outskirts well.',
    startEvents: ['npc:shankar', 'npc:raghunath'], location: { id: 'outskirts-forgotten-well', name: 'Forgotten outskirts well', x: -255, z: -110 },
    objectives: [
      { id: 'folklore', title: 'Hear the well’s local story', event: 'side:well:folklore' },
      { id: 'offerings', title: 'Examine the old offerings', event: 'side:well:offerings', locationId: 'well-offering-stone' },
      { id: 'inscription', title: 'Read the worn stone inscription', event: 'side:well:inscription' },
      { id: 'report', title: 'Share the discovery with Shankar', event: 'npc:shankar' },
    ],
    reward: { rupees: 30, items: ['well-offering-token'], clue: { id: 'forgotten-well-inscription', title: 'Forgotten well inscription', description: 'The inscription records a promise to remember those whose names were omitted. It repeats the three cuts found near the sealed well, but gives no explanation for the rain.', type: 'document', source: 'Forgotten outskirts well' } },
    cinematic: 'sidequest-discovery',
  },
  {
    id: 'silent-school', title: 'The Silent School', giver: 'Sita',
    description: 'Compare the school attendance register with the old class list and preserve the missing names.',
    startEvents: ['npc:sita'], location: { id: 'devgaon-school-record-room', name: 'School record room', x: -320, z: -45 },
    objectives: [
      { id: 'register', title: 'Read the old attendance register', event: 'side:school:register' },
      { id: 'absence-list', title: 'Compare the names on the class list', event: 'side:school:absence-list', locationId: 'school-class-list' },
      { id: 'report', title: 'Return the records to Sita', event: 'npc:sita' },
    ],
    reward: { rupees: 50, items: ['school-register-copy'], clue: { id: 'school-absence-record', title: 'School absence record', description: 'Several dates match the old monsoon entries. The records establish who was absent, but not where those villagers went.', type: 'document', source: 'Devgaon primary school' } },
    cinematic: 'sidequest-resolution',
  },
  {
    id: 'midnight-photograph', title: 'The Midnight Photograph', giver: 'Discovery',
    description: 'Compare the 1998 family photograph with the place where it was taken, then inspect the second exposure.',
    startEvents: ['clue:family-photo'], location: { id: 'mansion-photo-location', name: 'Photograph location at the old mansion', x: -580, z: -380 },
    objectives: [
      { id: 'site', title: 'Visit the place shown in the photograph', event: 'side:photo:site' },
      { id: 'exposure', title: 'Examine the hidden second exposure', event: 'side:photo:double-exposure', locationId: 'mansion-darkroom' },
    ],
    reward: { rupees: 40, items: ['midnight-photograph'], clue: { id: 'midnight-second-exposure', title: 'The photograph’s second exposure', description: 'A faint second exposure shows the same doorway from the inside. No figure can be identified, and the image does not establish who took it.', type: 'photograph', source: 'Ancestral mansion' } },
    cinematic: 'sidequest-discovery',
  },
  {
    id: 'farmers-warning', title: "The Farmer's Warning", giver: 'Gopal Kaka',
    description: 'Inspect the daytime field marks and return after sunset to learn why Gopal will not enter the paddy plots.',
    startEvents: ['npc:gopal'], location: { id: 'gopal-rice-field', name: 'Gopal Kaka’s rice field', x: -180, z: 430 },
    objectives: [
      { id: 'prints', title: 'Examine the unusual footprints', event: 'side:farmer:prints' },
      { id: 'night-field', title: 'Return after sunset and investigate the field edge', event: 'side:farmer:night-field', locationId: 'field-edge-watchpoint' },
      { id: 'report', title: 'Tell Gopal what you heard', event: 'npc:gopal' },
    ],
    reward: { rupees: 55, items: ['field-charm'], clue: { id: 'field-night-warning', title: 'Gopal’s field warning', description: 'The footprints stop at the irrigation channel. At night, a voice repeats the farmer’s name from beyond the paddy, but no person is found.', type: 'clue', source: 'Rice fields' } },
    cinematic: 'sidequest-discovery',
  },
  {
    id: 'old-radio', title: 'The Old Radio', giver: 'Discovery',
    description: 'Restore power to the abandoned house radio and tune the narrow band carrying a familiar voice.',
    startEvents: ['side:radio:discover'], location: { id: 'mansion-radio-room', name: 'Radio room in the abandoned house', x: -590, z: -360 },
    objectives: [
      { id: 'battery', title: 'Find a working battery for the radio', event: 'side:radio:battery' },
      { id: 'tune', title: 'Tune the radio to the marked frequency', event: 'side:radio:tune', locationId: 'radio-frequency-note' },
      { id: 'transmission', title: 'Listen to the full transmission', event: 'side:radio:transmission' },
    ],
    reward: { rupees: 70, items: ['radio-frequency-card'], clue: { id: 'old-radio-transmission', title: 'Recorded radio transmission', description: 'The transmission repeats a date, a bus route and the phrase “leave the page blank.” It resembles the wording on the school and bus records, but the speaker cannot be identified.', type: 'audio-log', source: 'Abandoned mansion radio room' } },
    cinematic: 'sidequest-resolution',
  },
]);

const DISCOVERIES = Object.freeze([
  { id: 'child-footprint-trail', name: 'Footprint trail', x: -358, z: -112, description: 'Small footprints lead away from the family courtyard.' },
  { id: 'dry-pump-shelter', name: 'Dry pump shelter', x: -300, z: -170, description: 'A sheltered pump room where the missing child waited safely for the rain to pass.' },
  { id: 'old-delivery-cache', name: 'Old delivery cache', x: 48, z: -125, description: 'A covered parcel cache beside the old road.' },
  { id: 'forest-auto-bend', name: 'Forest road bend', x: 380, z: 225, description: 'The final turn marked on Bhola’s auto route slip.' },
  { id: 'well-offering-stone', name: 'Offering stone', x: -232, z: -155, description: 'A small respectful offering place beside the forgotten well.' },
  { id: 'school-class-list', name: 'Old class list', x: -328, z: -61, description: 'A class list with several names carefully crossed out.' },
  { id: 'mansion-darkroom', name: 'Mansion darkroom', x: -604, z: -392, description: 'A narrow room where the old photograph was developed.' },
  { id: 'field-edge-watchpoint', name: 'Field edge watchpoint', x: -205, z: 462, description: 'The place where the night voice was heard beyond the irrigation channel.' },
  { id: 'radio-frequency-note', name: 'Radio frequency note', x: -565, z: -350, description: 'A grease-pencil frequency mark under the radio dial.' },
  { id: 'mahadev-shrine', name: 'Ancient Mahadev Temple shrine court', x: 720, z: -345, description: 'A weathered Nandi statue faces the sanctum; oil lamps and bells are arranged as signs of continuing devotion.' },
  { id: 'riverside-steps', name: 'Riverside steps', x: 220, z: -820, description: 'Old stone steps carry flood marks from several monsoons.' },
  { id: 'hill-overlook', name: 'Hidden hill overlook', x: -930, z: 250, description: 'A narrow lookout gives a view of the village, fields and temple ridge.' },
]);

const clone = (value) => JSON.parse(JSON.stringify(value));
const QUEST_BY_ID = new Map(QUESTS.map((quest) => [quest.id, quest]));
const ENDING_IDS = ['forgotten', 'truth', 'complete-revelation'];

/** Optional story progression, hidden-location discovery and evidence-led ending selection. */
export class Phase11Director {
  constructor(savedState = null) {
    this.quests = new Map(QUESTS.map((quest) => [quest.id, { id: quest.id, status: 'undiscovered', objectiveIndex: 0, completedAt: null }]));
    this.eventHistory = new Set();
    this.discoveredLocations = new Set();
    this.completedEndings = new Set();
    this.selectedEnding = null;
    if (savedState) this.restore(savedState);
  }

  recordEvent(eventId, { repeatable = false } = {}) {
    if (typeof eventId !== 'string' || !eventId) return { accepted: false, transitions: [], rewards: [], cinematics: [] };
    if (!repeatable && this.eventHistory.has(eventId)) return { accepted: true, duplicate: true, transitions: [], rewards: [], cinematics: [] };
    if (!repeatable) this.eventHistory.add(eventId);
    const transitions = []; const rewards = []; const cinematics = [];
    for (const definition of QUESTS) {
      const state = this.quests.get(definition.id);
      if (state.status === 'undiscovered' && definition.startEvents.includes(eventId)) {
        state.status = 'active';
        this.discoverLocation(definition.location.id);
        transitions.push({ type: 'started', questId: definition.id, title: definition.title, description: definition.description });
        continue;
      }
      if (state.status !== 'active') continue;
      const objective = definition.objectives[state.objectiveIndex];
      if (!objective || objective.event !== eventId) continue;
      state.objectiveIndex += 1;
      transitions.push({ type: 'objective', questId: definition.id, objectiveId: objective.id, title: objective.title, complete: state.objectiveIndex >= definition.objectives.length });
      if (objective.locationId) this.discoverLocation(objective.locationId);
      if (state.objectiveIndex >= definition.objectives.length) {
        state.status = 'completed'; state.completedAt = eventId;
        rewards.push({ questId: definition.id, ...clone(definition.reward) });
        transitions.push({ type: 'completed', questId: definition.id, title: definition.title });
        if (definition.cinematic) cinematics.push(definition.cinematic);
      }
    }
    return { accepted: true, duplicate: false, transitions, rewards, cinematics };
  }

  canTrigger(eventId) {
    if (typeof eventId !== 'string') return false;
    for (const definition of QUESTS) {
      const state = this.quests.get(definition.id);
      if (state.status === 'undiscovered' && definition.startEvents.includes(eventId)) return true;
      if (state.status === 'active' && definition.objectives[state.objectiveIndex]?.event === eventId) return true;
    }
    return false;
  }

  discoverLocation(locationId) {
    if (![...DISCOVERIES.map((entry) => entry.id), ...QUESTS.map((quest) => quest.location.id)].includes(locationId)) return false;
    const before = this.discoveredLocations.size;
    this.discoveredLocations.add(locationId);
    return this.discoveredLocations.size !== before;
  }

  dialogueForNpc(npcId, language = 'en') {
    const complete = (id) => this.quests.get(id)?.status === 'completed';
    const lines = {
      ramesh: complete('rameshs-last-samosa') ? { en: 'You found the parcel. We still do not know where the supplier went, but I will close this route before sunset from now on.', hi: 'पार्सल मिल गया। सप्लायर कहाँ गया, यह अभी पता नहीं, लेकिन अब यह रास्ता सूर्यास्त से पहले बंद कर दूँगा।' } : null,
      sita: complete('missing-child') && complete('silent-school') ? { en: 'The child is home, and the old names are recorded again. Thank you for listening to both stories.', hi: 'बच्चा घर पहुँच गया और पुराने नाम फिर दर्ज हो गए। दोनों कहानियाँ सुनने के लिए धन्यवाद।' } : complete('missing-child') ? { en: 'The family is together again. You gave them a night they can finally sleep through.', hi: 'परिवार फिर साथ है। अब वे चैन से रात बिता सकेंगे।' } : complete('silent-school') ? { en: 'The attendance book is safe. The names will not be erased a second time.', hi: 'हाज़िरी की किताब सुरक्षित है। ये नाम अब दोबारा नहीं मिटेंगे।' } : null,
      bhola: complete('abandoned-auto') ? { en: 'I will keep the auto parked in daylight. At night, I am taking the long way home.', hi: 'ऑटो दिन में ही चलाऊँगा। रात में घर जाने के लिए लंबा रास्ता लूँगा।' } : null,
      shankar: complete('forgotten-well') ? { en: 'You read the stone with respect. That is more than most people have done in years.', hi: 'तुमने पत्थर को सम्मान से पढ़ा। बरसों में बहुत कम लोगों ने ऐसा किया है।' } : null,
      gopal: complete('farmers-warning') ? { en: 'I still do not go into the field after sunset. But now I know where the voice stops.', hi: 'मैं अब भी सूर्यास्त के बाद खेत में नहीं जाता। पर अब पता है कि आवाज़ कहाँ रुकती है।' } : null,
      mohan: complete('old-radio') ? { en: 'A radio can carry a voice a long way. It cannot tell us who was brave enough to speak.', hi: 'रेडियो आवाज़ दूर तक पहुँचा सकता है। यह नहीं बता सकता कि बोलने की हिम्मत किसने की।' } : null,
      kamla: complete('midnight-photograph') ? { en: 'That photograph belongs in the notebook, not in a locked drawer.', hi: 'वह तस्वीर संदूक में नहीं, तुम्हारी नोटबुक में होनी चाहिए।' } : null,
      chhotu: complete('forgotten-well') ? { en: 'I have sharpened tools for the temple workers for years. Those old cuts were made deliberately.', hi: 'मैं बरसों से मंदिर के कारीगरों के औज़ार तेज़ करता आया हूँ। वे पुराने निशान जानबूझकर बनाए गए थे।' } : null,
    };
    return lines[npcId]?.[language === 'hi' ? 'hi' : 'en'] ?? null;
  }

  selectEnding(mainCampaignComplete) {
    if (!mainCampaignComplete) return null;
    const core = ['forgotten-well', 'silent-school', 'midnight-photograph', 'old-radio'];
    const count = core.filter((id) => this.quests.get(id)?.status === 'completed').length;
    const id = count === core.length ? 'complete-revelation' : count >= 2 ? 'truth' : 'forgotten';
    this.selectedEnding = id;
    return id;
  }

  completeEnding(endingId) {
    if (!ENDING_IDS.includes(endingId) || this.selectedEnding !== endingId) return false;
    this.completedEndings.add(endingId);
    return true;
  }

  endingCinematicId(endingId = this.selectedEnding) {
    return ({ forgotten: 'ending-forgotten', truth: 'ending-truth', 'complete-revelation': 'ending-revelation' })[endingId] ?? null;
  }

  endingText(endingId = this.selectedEnding) {
    return ({
      forgotten: 'At the bus stop, the photograph turns in your hand. Your own handwriting waits on the back: “I came back to close it. If you are reading this, I failed.” The destination board changes to YOUR HOME. Dawn reaches Devgaon, but the school names, old well and radio voices remain only partly understood; unanswered stories still wait in the village.',
      truth: 'At the bus stop, the photograph turns in your hand. Your own handwriting waits on the back: “I came back to close it. If you are reading this, I failed.” The destination board changes to YOUR HOME. The main record and the strongest village testimonies now agree. Devgaon can no longer erase the people and dates it tried to forget. The origin of the supernatural rain remains uncertain, but the truth that was hidden is preserved.',
      'complete-revelation': 'At the bus stop, the photograph turns in your hand. Your own handwriting waits on the back: “I came back to close it. If you are reading this, I failed.” The destination board changes to YOUR HOME. The school register, forgotten well, second photograph and radio testimony have been preserved together. The village finally has a continuous record of the forty-six nights and the unfinished forty-seventh. The rain’s ultimate origin remains unknown, but no name has to disappear from the record again.',
    })[endingId] ?? 'The road out of Devgaon is open.';
  }

  snapshot() {
    return {
      version: 1,
      quests: QUESTS.map((definition) => {
        const state = this.quests.get(definition.id);
        return { id: definition.id, title: definition.title, description: definition.description, giver: definition.giver, status: state.status, objectiveIndex: state.objectiveIndex, objectives: definition.objectives.map((objective, index) => ({ id: objective.id, title: objective.title, complete: state.status === 'completed' || index < state.objectiveIndex, active: state.status === 'active' && index === state.objectiveIndex })), location: clone(definition.location) };
      }),
      discoveredLocations: [...this.discoveredLocations].map((id) => clone(DISCOVERIES.find((entry) => entry.id === id) ?? QUESTS.find((quest) => quest.location.id === id)?.location)).filter(Boolean),
      completedEndings: [...this.completedEndings], selectedEnding: this.selectedEnding,
      completedCount: [...this.quests.values()].filter((state) => state.status === 'completed').length,
    };
  }

  serialize() {
    return { version: 1, eventHistory: [...this.eventHistory], quests: [...this.quests].map(([id, state]) => ({ id, ...state })), discoveredLocations: [...this.discoveredLocations], completedEndings: [...this.completedEndings], selectedEnding: this.selectedEnding };
  }

  restore(data) {
    if (!data || data.version !== 1 || !Array.isArray(data.quests)) return false;
    const restored = new Map(QUESTS.map((quest) => [quest.id, { id: quest.id, status: 'undiscovered', objectiveIndex: 0, completedAt: null }]));
    for (const entry of data.quests) {
      const definition = QUEST_BY_ID.get(entry?.id);
      if (!definition || !['undiscovered', 'active', 'completed'].includes(entry.status)) continue;
      const maximum = definition.objectives.length;
      let status = entry.status;
      let index = Number.isInteger(entry.objectiveIndex) ? entry.objectiveIndex : 0;
      if (status === 'undiscovered') index = 0;
      else if (status === 'completed') index = maximum;
      else index = Math.max(0, Math.min(maximum - 1, index));
      restored.set(entry.id, { id: entry.id, status, objectiveIndex: index, completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : null });
    }
    this.quests = restored;
    this.eventHistory = new Set((Array.isArray(data.eventHistory) ? data.eventHistory : []).filter((id) => typeof id === 'string').slice(-256));
    const knownLocations = new Set([...DISCOVERIES.map((entry) => entry.id), ...QUESTS.map((quest) => quest.location.id)]);
    this.discoveredLocations = new Set((Array.isArray(data.discoveredLocations) ? data.discoveredLocations : []).filter((id) => knownLocations.has(id)));
    this.completedEndings = new Set((Array.isArray(data.completedEndings) ? data.completedEndings : []).filter((id) => ENDING_IDS.includes(id)));
    this.selectedEnding = ENDING_IDS.includes(data.selectedEnding) ? data.selectedEnding : null;
    return true;
  }

  static questCatalog() { return clone(QUESTS); }
  static discoveryCatalog() { return clone(DISCOVERIES); }
  static endingCatalog() { return ENDING_IDS.map((id) => ({ id, cinematicId: ({ forgotten: 'ending-forgotten', truth: 'ending-truth', 'complete-revelation': 'ending-revelation' })[id] })); }
}
