/** Pure, authored camera-rail and subtitle data. Kept free of Three.js for deterministic tests. */
const OPENING = [
  { duration: 5, from: [0, 0.1, 0], to: [0, 0.1, 0], lookFrom: [0, 0, -1], lookTo: [0, 0, -1], speaker: 'DEVGAON', hi: 'बारिश की आवाज़… और फिर ख़ामोशी।', en: 'The rain is falling… then silence.', black: true, action: 'rain-black' },
  { duration: 8, from: [0, 118, 142], to: [0, 78, 96], lookFrom: [0, 0, 0], lookTo: [0, 0, -18], speaker: 'DEVGAON', hi: 'देवगाँव। दिन में एक साधारण गाँव।', en: 'Devgaon. An ordinary village by daylight.' },
  { duration: 10, from: [-56, 20, 48], to: [-22, 11, 22], lookFrom: [0, 0, -18], lookTo: [0, 0, -10], speaker: 'NARRATION', hi: 'लोग अपने काम में लगे हैं। किसी को आज की रात का अंदाज़ा नहीं।', en: 'People go about their lives. Nobody knows what this evening will bring.' },
  { duration: 8, from: [-246, 22, 502], to: [-190, 13, 468], lookFrom: [-180, 0, 430], lookTo: [-180, 0, 430], speaker: 'NARRATION', hi: 'खेतों के पार, पुराना रास्ता जंगल तक जाता है।', en: 'Beyond the fields, an old path leads toward the forest.' },
  { duration: 8, from: [770, 28, -275], to: [746, 14, -310], lookFrom: [720, 0, -330], lookTo: [720, 0, -330], speaker: 'NARRATION', hi: 'और पहाड़ी पर, वह मंदिर जिसे कोई खोलना नहीं चाहता।', en: 'And on the ridge, a temple nobody wants opened.' },
  { duration: 7, from: [9, 8, -31], to: [2, 5, -39], lookFrom: [0, 3, -42], lookTo: [0, 3, -42], speaker: 'TEMPLE BELL', hi: 'घंटी अपने आप हिलती है।', en: 'The temple bell moves without a hand.' , action: 'bell' },
  { duration: 7, from: [13, 4, -25], to: [7, 3, -35], lookFrom: [0, 1.3, -39], lookTo: [0, 1.3, -39], speaker: 'UNKNOWN', hi: 'कोई वहाँ खड़ा है…', en: 'Someone is standing there…', action: 'silhouette' },
  { duration: 10, from: [10, 5, 38], to: [5, 3.2, 28], lookFrom: [4, 1.4, 24], lookTo: [4, 1.4, 24], speaker: 'NARRATION', hi: 'तुम्हारी सवारी गाँव के आख़िरी मोड़ पर रुकती है।', en: 'Your ride stops at the last turn into the village.', action: 'arrival-drive' },
  { duration: 12, from: [8, 3.8, 26], to: [6.2, 2.8, 23], lookFrom: [5.2, 1.1, 24], lookTo: [5.2, 1.1, 24], speaker: 'DRIVER', hi: 'बस। इसके आगे नहीं। रात होने से पहले लौट जाओ।', en: 'That is as far as I go. Turn back before nightfall.' },
  { duration: 8, from: [2, 2.6, 24], to: [1.2, 2.1, 23], lookFrom: [4.1, 1.9, 23], lookTo: [4.1, 1.9, 23], speaker: 'NOTE', hi: 'घर मत आना।', en: 'DO NOT COME HOME.', action: 'warning-note' },
  { duration: 10, from: [-565, 18, -347], to: [-580, 10, -368], lookFrom: [-580, 2, -380], lookTo: [-580, 2, -380], speaker: 'NARRATION', hi: 'हवेली की एक खिड़की में परछाईं रुकती है।', en: 'A silhouette pauses in one window of the ancestral house.', action: 'mansion-silhouette' },
  { duration: 12, from: [0, 36, 66], to: [0, 25, 46], lookFrom: [0, 0, -8], lookTo: [0, 0, -8], speaker: 'THE LAST MONSOON', hi: 'कुछ राज़ दफ़न ही रहने चाहिए।', en: 'Some secrets should remain buried.', title: 'THE LAST MONSOON' },
];

export const CINEMATIC_SEQUENCES = Object.freeze({
  opening: { duration: 105, shots: OPENING },
  'first-supernatural-incident': { duration: 8, shots: [
    { duration: 4, from: [4, 5, -30], to: [1, 3, -39], lookFrom: [0, 2.2, -42], lookTo: [0, 2.2, -42], speaker: 'THE WELL', hi: 'घंटी बँधी है… फिर यह आवाज़ कहाँ से आई?', en: 'The bell is tied… so where did that sound come from?', action: 'bell' },
    { duration: 4, from: [1, 3, -38], to: [-1.5, 2.2, -42], lookFrom: [0, 1.1, -42], lookTo: [0.3, 1.4, -42], speaker: 'UNKNOWN', hi: 'अँधेरे में कोई साँस ले रहा है।', en: 'Something is breathing in the dark.', action: 'silhouette' },
  ] },
  'first-monster-reveal': { duration: 9, shots: [
    { duration: 4.5, from: [8, 4, -48], to: [2, 2.7, -43], lookFrom: [0, 1, -39], lookTo: [0.5, 1.2, -39.5], speaker: 'YOU', hi: 'वह कुएँ से बाहर आ रहा है।', en: 'Something is climbing out of the well.' },
    { duration: 4.5, from: [4, 2.8, -45], to: [2.1, 2.3, -41.8], lookFrom: [0.5, 1.3, -39.5], lookTo: [0.5, 1.3, -39.5], speaker: 'THE RAIN-BOUND', hi: 'भागो!', en: 'RUN.' },
  ] },
  'temple-discovery': { duration: 10, shots: [
    { duration: 5, from: [742, 17, -305], to: [730, 9, -320], lookFrom: [720, 2, -330], lookTo: [720, 2, -330], speaker: 'NARRATION', hi: 'पत्थर पर बने निशान उसी पुराने कुएँ की ओर इशारा करते हैं।', en: 'The marks in the stone point back toward the old well.' },
    { duration: 5, from: [725, 6, -320], to: [720, 4, -325], lookFrom: [720, 1, -330], lookTo: [720, 1, -330], speaker: 'YOU', hi: 'यह रास्ता नीचे जाता है।', en: 'This passage leads below.' },
  ] },
  'meera-revelation': { duration: 8, shots: [
    { duration: 4, from: [-580, 4, -362], to: [-585, 2.4, -368], lookFrom: [-588, 1.5, -370], lookTo: [-588, 1.5, -370], speaker: 'MEERA', hi: 'छियालीस रातें। अगली रात का नाम अभी लिखा नहीं गया।', en: 'Forty-six nights. The next name has not been written yet.' },
    { duration: 4, from: [-586, 2.5, -367], to: [-590, 2, -369], lookFrom: [-588, 1.4, -370], lookTo: [-588, 1.4, -370], speaker: 'MEERA', hi: 'मुझे डर है कि वह नाम तुम्हारा होगा।', en: 'I am afraid that name will be yours.' },
  ] },
  'final-confrontation': { duration: 9, shots: [
    { duration: 4.5, from: [7, 5, -49], to: [2.5, 2.5, -43], lookFrom: [0.5, 1.2, -39.5], lookTo: [0.5, 1.2, -39.5], speaker: 'THE RAIN-BOUND', hi: 'छियालीस रातों से यह रास्ता तुम्हारा इंतज़ार कर रहा था।', en: 'This road has been waiting for you for forty-six nights.' },
    { duration: 4.5, from: [2.5, 2.5, -43], to: [-2, 2.2, -37], lookFrom: [0.5, 1.1, -39.5], lookTo: [0.5, 1.1, -39.5], speaker: 'YOU', hi: 'आज रात यह यहीं खत्म होगा।', en: 'Tonight, this ends here.' },
  ] },
  ending: { duration: 14, shots: [
    { duration: 5, from: [0, 15, 32], to: [0, 9, 25], lookFrom: [0, 1, 18], lookTo: [0, 1, 18], speaker: 'NARRATION', hi: 'बारिश की आवाज़ धीरे-धीरे थम जाती है।', en: 'The sound of rain slowly falls away.' },
    { duration: 5, from: [2, 5, 18], to: [0, 4, 14], lookFrom: [0, 1.5, 17], lookTo: [0, 1.5, 17], speaker: 'YOU', hi: 'सुबह हो गई… पर यह अंत नहीं है।', en: 'It is morning… but this is not the end.' },
    { duration: 4, from: [0, 28, 46], to: [0, 23, 40], lookFrom: [0, 0, -10], lookTo: [0, 0, -10], speaker: 'THE LAST MONSOON', hi: 'कुछ राज़ दफ़न ही रहने चाहिए।', en: 'Some secrets should remain buried.', title: 'THE LAST MONSOON' },
  ] },
  'sidequest-resolution': { duration: 6, shots: [
    { duration: 3, from: [-340, 3.2, -74], to: [-332, 2.4, -70], lookFrom: [-330, 1.1, -70], lookTo: [-330, 1.1, -70], speaker: 'DEVGAON', hi: 'एक छोटी कहानी को उसका जवाब मिल गया।', en: 'One small village story has found an answer.' },
    { duration: 3, from: [-332, 2.6, -70], to: [-329, 2.2, -68], lookFrom: [-330, 1.2, -70], lookTo: [-330, 1.2, -70], speaker: 'NARRATION', hi: 'कभी-कभी मदद करना ही काफ़ी होता है।', en: 'Sometimes, helping is enough.' },
  ] },
  'sidequest-discovery': { duration: 7, shots: [
    { duration: 3.5, from: [428, 8, 192], to: [422, 4.5, 184], lookFrom: [420, 1.2, 180], lookTo: [420, 1.2, 180], speaker: 'DEVGAON', hi: 'पुरानी जगहों पर कहानियाँ बची रहती हैं।', en: 'Old places keep stories long after people leave.' },
    { duration: 3.5, from: [422, 4.5, 184], to: [419, 3.1, 181], lookFrom: [420, 1.2, 180], lookTo: [420, 1.2, 180], speaker: 'NARRATION', hi: 'हर निशान किसी जवाब तक नहीं ले जाता।', en: 'Not every trace leads to an answer.' },
  ] },
  'ending-forgotten': { duration: 7, shots: [
    { duration: 3.5, from: [3, 4, 22], to: [0, 3, 17], lookFrom: [0, 1.2, 18], lookTo: [0, 1.2, 18], speaker: 'NARRATION', hi: 'कुछ नाम अब भी रजिस्टर से बाहर हैं।', en: 'Some names are still missing from the record.' },
    { duration: 3.5, from: [0, 20, 42], to: [0, 15, 34], lookFrom: [0, 0, 12], lookTo: [0, 0, 12], speaker: 'THE LAST MONSOON', hi: 'देवगाँव पीछे रह गया। सवाल नहीं।', en: 'Devgaon is behind you. The questions are not.', title: 'THE FORGOTTEN' },
  ] },
  'ending-truth': { duration: 7, shots: [
    { duration: 3.5, from: [-5, 6, 20], to: [-1, 3.5, 17], lookFrom: [0, 1.2, 18], lookTo: [0, 1.2, 18], speaker: 'NARRATION', hi: 'गाँव के रिकॉर्ड अब एक-दूसरे से मेल खाते हैं।', en: 'The village records now agree with one another.' },
    { duration: 3.5, from: [0, 20, 42], to: [0, 15, 34], lookFrom: [0, 0, 12], lookTo: [0, 0, 12], speaker: 'THE LAST MONSOON', hi: 'जो छिपाया गया था, वह अब सुरक्षित है।', en: 'What was hidden has finally been preserved.', title: 'THE TRUTH' },
  ] },
  'ending-revelation': { duration: 9, shots: [
    { duration: 3, from: [725, 7, -343], to: [720, 4, -345], lookFrom: [720, 1, -345], lookTo: [720, 1, -345], speaker: 'NARRATION', hi: 'किताब, तस्वीर और आवाज़—तीनों अब साथ हैं।', en: 'The register, photograph and voice are finally together.' },
    { duration: 3, from: [0, 5, 18], to: [1, 3, 15], lookFrom: [0, 1, 17], lookTo: [0, 1, 17], speaker: 'YOU', hi: 'अब कोई नाम मिटाया नहीं जाएगा।', en: 'No name will be erased again.' },
    { duration: 3, from: [0, 24, 44], to: [0, 18, 36], lookFrom: [0, 0, 12], lookTo: [0, 0, 12], speaker: 'THE LAST MONSOON', hi: 'कुछ राज़ दफ़न ही रहने चाहिए।', en: 'Some secrets should remain buried.', title: 'THE COMPLETE REVELATION' },
  ] },
});

export function cinematicDuration(id, includeCharacterBeat = true) {
  const sequence = CINEMATIC_SEQUENCES[id];
  if (!sequence) return null;
  const total = sequence.shots.reduce((sum, shot) => sum + shot.duration, 0);
  return total + (id === 'opening' && includeCharacterBeat ? 5 : 0);
}
