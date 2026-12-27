import { NpcObstacleNavigation } from './NpcObstacleNavigation.js';

const point = (x, z) => Object.freeze({ x, z });

/** Authored village residents. Coordinates are world metres; appearance uses temporary original prototypes. */
export const DEVGAON_NPCS = Object.freeze([
  { id: 'ramesh', legacyId: 'samosaSeller', name: 'Ramesh', title: 'Samosa seller', occupation: 'Street-food vendor', personality: ['cheerful', 'talkative', 'observant'], appearance: { color: 0xa66d43, accent: 0x9b5b35, accessory: 'turban' }, home: point(8, -11), work: point(2.35, -15.15), region: 'village-centre', knowledge: ['market', 'old-well', 'bus-ledger'], relationships: ['Mohan: friendly rival', 'Bhola: daily customer'], shop: { item: 'samosa', label: 'Hot samosa', price: 20, stock: 8 }, schedule: { day: 'work', sunset: 'work', night: 'home' }, dialogue: { en: { greeting: ['Hot samosas! Fresh from the kadai. What brings you down this lane?', 'You look like you have walked a long way. Sit a minute.'], ordinary: ['The oil is expensive, but people still want a hot snack with their evening tea.', 'A good samosa should crackle before the first bite.'], joke: ['My samosas are so famous even the crows queue politely.'], gossip: ['Mohan says he closes early. I say he just wants the last biscuit for himself.'], directions: ['The old well is beyond the banyan, past the last lamp.'], investigation: ['I heard a bell near the sealed well, though the clapper was tied. Ask Raghunath Kaka about the old sealing.'], story: ['In the 1998 monsoon, a passenger was removed from the bus register. Nobody agrees who erased the name.'] }, hi: { greeting: ['गरम समोसे! अभी कड़ाही से निकले हैं। बताइए, क्या चाहिए?', 'बहुत दूर से आए लगते हो। थोड़ी देर बैठ जाओ।'], ordinary: ['तेल महँगा हो गया है, पर शाम की चाय के साथ समोसा तो चाहिए ही।'], joke: ['मेरे समोसे इतने मशहूर हैं कि कौवे भी लाइन लगाते हैं!'], gossip: ['मोहन कहता है जल्दी दुकान बंद करता है। असल में आख़िरी बिस्कुट खुद खाना चाहता है।'], directions: ['बरगद के आगे पुराना कुआँ है, आख़िरी लालटेन के पास।'], investigation: ['बंद कुएँ के पास घंटी सुनी थी, जबकि उसकी जीभ बँधी थी। रघुनाथ काका से पूछो।'], story: ['1998 की बरसात में बस के रजिस्टर से एक यात्री का नाम मिटाया गया था।'] } } },
  { id: 'mohan', legacyId: 'teaOwner', name: 'Mohan', title: 'Tea shop owner', occupation: 'Tea shop owner', personality: ['patient', 'wry', 'practical'], appearance: { color: 0x6e5142, accent: 0xb78b54, accessory: 'scarf' }, home: point(-8.1, -5.5), work: point(-2.35, -7.15), region: 'village-centre', knowledge: ['old-well', 'weather', 'families'], relationships: ['Ramesh: friendly rival', 'Pappu: younger cousin'], shop: { item: 'cutting-chai', label: 'Cutting chai', price: 15, stock: 12 }, schedule: { day: 'work', sunset: 'work', night: 'home' }, dialogue: { en: { greeting: ['Come in. One cutting chai, or are you only here for the gossip?', 'Sit by the counter. The kettle is always on before sunset.'], ordinary: ['The monsoon has been arriving later every year.', 'A village runs on tea, gossip and somebody remembering the keys.'], joke: ['My tea is strong enough to wake a sleeping buffalo.'], gossip: ['Pappu waters his tea. Do not tell him I said that.'], directions: ['Take the laterite road south, then follow the banyan path.'], investigation: ['My father helped seal the well. He refused to say what they heard below it.'], story: ['The night the well was sealed, three families left Devgaon before dawn. Meera knows one of those names.'] }, hi: { greeting: ['आइए, कटिंग चाय बनाऊँ या सिर्फ़ गाँव की बातें सुननी हैं?', 'काउंटर के पास बैठिए। शाम से पहले केतली चढ़ जाती है।'], ordinary: ['हर साल मानसून कुछ देर से आने लगा है।'], joke: ['मेरी चाय इतनी कड़क है कि सोया हुआ भैंसा भी उठ जाए!'], gossip: ['पप्पू अपनी चाय में पानी ज़्यादा डालता है। उससे मत कहना।'], directions: ['लाल मिट्टी वाली सड़क से दक्षिण जाओ, फिर बरगद का रास्ता पकड़ो।'], investigation: ['मेरे पिता ने कुआँ बंद करवाया था। नीचे से क्या सुनाई दिया, कभी नहीं बताया।'], story: ['कुआँ बंद होने वाली रात तीन परिवार सुबह होने से पहले गाँव छोड़ गए। उनमें से एक नाम मीरा जानती है।'] } } },
  { id: 'raghunath', name: 'Raghunath Kaka', title: 'Village elder', occupation: 'Retired panchayat elder', personality: ['measured', 'protective', 'secretive'], appearance: { color: 0xb8a17b, accent: 0xddd0ae, accessory: 'shawl' }, home: point(-11, -25), work: point(-1.5, -24), region: 'village-centre', knowledge: ['old-well', '1998', 'families', 'temple'], relationships: ['Shankar: trusts him', 'Meera: worried about her'], schedule: { day: 'work', sunset: 'home', night: 'home' }, dialogue: { en: { greeting: ['Sit, child. A village elder should listen before he speaks.', 'You have questions. Ask carefully; some answers hurt the living.'], ordinary: ['People forget the names of the dead before they forget old debts.', 'The panchayat register is kept dry, even in the heaviest rain.'], joke: ['At my age, even my shadow asks permission before following me.'], gossip: ['Shankar keeps the temple lamps burning long after the prayers end.'], directions: ['The old temple path begins behind the neem grove.'], investigation: ['The well was sealed after the 1998 monsoon. The order carries my signature, but I did not write it.'], story: ['Meera returned to Devgaon because of a letter. I told her to burn it. She kept it.'] }, hi: { greeting: ['बैठो बेटा। गाँव का बुज़ुर्ग पहले सुनता है, फिर बोलता है।'], ordinary: ['लोग पुराने कर्ज़ से पहले मरे हुओं के नाम भूल जाते हैं।'], joke: ['इस उम्र में मेरी परछाईं भी मेरे पीछे आने से पहले पूछती है!'], gossip: ['शंकर पूजा के बाद भी मंदिर के दीपक जलाए रखता है।'], directions: ['पुराने मंदिर का रास्ता नीम के झुरमुट के पीछे से जाता है।'], investigation: ['1998 की बरसात के बाद कुआँ बंद हुआ। आदेश पर मेरे दस्तख़त हैं, पर लिखा मैंने नहीं था।'], story: ['मीरा एक ख़त लेकर लौटी थी। मैंने जलाने को कहा, उसने रख लिया।'] } } },
  { id: 'bhola', name: 'Bhola', title: 'Auto driver', occupation: 'Auto-rickshaw driver', personality: ['helpful', 'impatient', 'streetwise'], appearance: { color: 0x496b54, accent: 0xd5b54e, accessory: 'cap' }, home: point(10, -3), work: point(3.5, -2), region: 'village-centre', knowledge: ['roads', 'floods', 'bus-ledger'], relationships: ['Ramesh: customer', 'Gopal: regular passenger'], schedule: { day: 'work', sunset: 'work', night: 'home' }, dialogue: { en: { greeting: ['Need a ride? The roads are better before the rain.', 'I know every shortcut in Devgaon. Most are still passable.'], ordinary: ['My auto has three speeds: slow, slower and downhill.', 'The bridge rattles, but it has survived every monsoon so far.'], joke: ['My meter is honest. The potholes are the thieves.'], gossip: ['The last bus used to stop at the mansion road. It does not anymore.'], directions: ['Fields are northwest; the riverside road bends past the temple.'], investigation: ['I drove Meera from the bus stop. She carried a wet envelope, but it had not rained.'], story: ['The bus ledger has a second page. It was moved to the old depot near the flooded settlement.'] }, hi: { greeting: ['सवारी चाहिए? बारिश से पहले सड़कें बेहतर रहती हैं।'], ordinary: ['मेरे ऑटो में तीन रफ़्तार हैं—धीमी, और धीमी, और ढलान पर तेज़।'], joke: ['मीटर ईमानदार है, गड्ढे चोर हैं!'], gossip: ['पुरानी बस हवेली वाले रास्ते पर रुकती थी। अब नहीं।'], directions: ['खेत उत्तर-पश्चिम में हैं; नदी का रास्ता मंदिर के आगे मुड़ता है।'], investigation: ['मैं मीरा को बस अड्डे से लाया था। उसके पास गीला ख़त था, जबकि बारिश हुई ही नहीं थी।'], story: ['बस रजिस्टर का दूसरा पन्ना बाढ़ वाले पुराने डिपो में रखा है।'] } } },
  { id: 'pappu', name: 'Pappu', title: 'Chai stall owner', occupation: 'Roadside chai vendor', personality: ['energetic', 'competitive', 'kind'], appearance: { color: 0x8a5940, accent: 0xd6a56a, accessory: 'headband' }, home: point(8, -8), work: point(4.8, -9.5), region: 'village-centre', knowledge: ['market', 'villagers', 'forest'], relationships: ['Mohan: cousin', 'Sita: supplies tea for school'], shop: { item: 'jaggery-chai', label: 'Jaggery chai', price: 12, stock: 10 }, schedule: { day: 'work', sunset: 'work', night: 'home' }, dialogue: { en: { greeting: ['Pappu’s stall! Best chai on this side of the river.', 'Come, come. I have a fresh pot and two clean glasses.'], ordinary: ['I sell tea, but I hear the whole village before noon.', 'Children from the school come here for warm milk.'], joke: ['Mohan makes tea. I make people remember tea.'], gossip: ['Sita has been asking why the school bell rings at night.'], directions: ['The school is west of the village road; the forest trail starts beyond the fields.'], investigation: ['A forest guard came asking about a girl humming near the old temple.'], story: ['Meera asked me to keep a parcel safe. I gave it to Kamla at the market.'] }, hi: { greeting: ['पप्पू की दुकान! नदी के इस पार सबसे अच्छी चाय।'], ordinary: ['मैं चाय बेचता हूँ, पर दोपहर से पहले पूरे गाँव की ख़बर सुन लेता हूँ।'], joke: ['मोहन चाय बनाता है, मैं लोगों को चाय याद करवाता हूँ!'], gossip: ['सीता पूछ रही थी कि स्कूल की घंटी रात में क्यों बजती है।'], directions: ['स्कूल गाँव की सड़क के पश्चिम में है; जंगल का रास्ता खेतों के आगे है।'], investigation: ['एक वनरक्षक ने पुराने मंदिर के पास गुनगुनाती लड़की के बारे में पूछा था।'], story: ['मीरा ने एक पार्सल रखने को दिया था। मैंने बाज़ार में कमला को दे दिया।'] } } },
  { id: 'sita', name: 'Sita', title: 'Teacher', occupation: 'Primary school teacher', personality: ['warm', 'disciplined', 'curious'], appearance: { color: 0x536b8d, accent: 0xe4d7b8, accessory: 'braid' }, home: point(-322, -60), work: point(-330, -48), region: 'residential-outskirts', knowledge: ['children', '1998', 'school-bell'], relationships: ['Kamla: friend', 'Raghunath: respects him'], schedule: { day: 'work', sunset: 'home', night: 'home' }, dialogue: { en: { greeting: ['Namaste. The school day is nearly over. Are you looking for someone?', 'Please speak softly; the children are studying.'], ordinary: ['Children learn quickly when they feel safe.', 'I keep old attendance books in a locked cupboard.'], joke: ['My students can hear a dropped pencil from three classrooms away.'], gossip: ['One child drew the same woman in every monsoon picture.'], directions: ['The clinic is beside the residential lane, near the old water tank.'], investigation: ['The school register for July 1998 has a page torn out. I found the binding thread near the temple.'], story: ['Meera used to sit in the last classroom. Her name appears in a register from before she was born.'] }, hi: { greeting: ['नमस्ते। स्कूल की छुट्टी होने वाली है। क्या किसी को ढूँढ़ रहे हैं?'], ordinary: ['बच्चे तभी जल्दी सीखते हैं जब उन्हें सुरक्षित महसूस होता है।'], joke: ['मेरे बच्चे तीन कमरों दूर गिरी पेंसिल की आवाज़ सुन लेते हैं!'], gossip: ['एक बच्चा हर बरसात की तस्वीर में उसी औरत को बनाता है।'], directions: ['क्लिनिक रिहायशी गली में पुराने पानी के टैंक के पास है।'], investigation: ['जुलाई 1998 के स्कूल रजिस्टर का एक पन्ना फटा है। उसकी जिल्द का धागा मंदिर के पास मिला।'], story: ['मीरा आख़िरी कक्षा में बैठती थी। उसका नाम उसके जन्म से पहले के रजिस्टर में है।'] } } },
  { id: 'shankar', legacyId: 'villager', name: 'Shankar', title: 'Temple caretaker', occupation: 'Temple caretaker', personality: ['devout', 'cautious', 'gentle'], appearance: { color: 0x4c6260, accent: 0xc3a45e, accessory: 'prayer-cloth' }, home: point(8, -27), work: point(2.6, -28.1), region: 'village-centre', knowledge: ['temple', 'old-well', 'bells'], relationships: ['Raghunath: trusts him', 'Meera: avoids her questions'], schedule: { day: 'work', sunset: 'work', night: 'home' }, dialogue: { en: { greeting: ['The temple is open. Leave your footwear by the steps.', 'May the road be kind to you. What do you seek?'], ordinary: ['I replace the oil in the lamps every evening.', 'Some bells ring when the wind is still.'], joke: ['Even the temple cat ignores my prayers when it is hungry.'], gossip: ['Raghunath Kaka visits the shrine before sunrise.'], directions: ['Follow the stone markers uphill to the old complex.'], investigation: ['The bell rope at the well is tied, but the temple bell has a fresh cut in its cord.'], story: ['Meera asked me to open the sealed sanctum. I refused. Something knocked from the other side.'] }, hi: { greeting: ['मंदिर खुला है। जूते सीढ़ियों के पास उतार दें।'], ordinary: ['मैं हर शाम दीपकों में तेल भरता हूँ।'], joke: ['भूखी मंदिर की बिल्ली मेरी प्रार्थना भी नहीं सुनती!'], gossip: ['रघुनाथ काका सूरज निकलने से पहले मंदिर आते हैं।'], directions: ['पत्थर के निशानों का पीछा करो, रास्ता पुराने मंदिर तक जाएगा।'], investigation: ['कुएँ की रस्सी बँधी है, लेकिन मंदिर की घंटी की डोरी नई कटी है।'], story: ['मीरा ने बंद गर्भगृह खोलने को कहा था। मैंने मना किया। भीतर से किसी ने दस्तक दी।'] } } },
  { id: 'meera', name: 'Meera', title: 'Returning resident', occupation: 'Archivist / returning resident', personality: ['reserved', 'intelligent', 'haunted'], appearance: { color: 0x6c526e, accent: 0xc4a9a1, accessory: 'shawl' }, home: point(-568, -390), work: point(-588, -370), region: 'ancestral-mansion', knowledge: ['1998', 'family-letter', 'identity'], relationships: ['Raghunath: distrusts him', 'Sita: old friend'], schedule: { day: 'work', sunset: 'work', night: 'home' }, dialogue: { en: { greeting: ['You should not have come looking for me. Not yet.', 'I remember your face, though I know we have never met.'], ordinary: ['The mansion smells of damp paper and old jasmine.', 'I came back to return something that was never mine.'], joke: ['I tried to leave Devgaon. Even the bus conductor said my ticket was already used.'], gossip: ['Raghunath knows why my family left. He will not tell you.'], directions: ['The servants’ stair is behind the western courtyard wall.'], investigation: ['The letter is dated 17 July 1998. It is addressed to someone with your name.'], story: ['I was told to keep the second anklet safe. The first one is under the well. Do not let them meet.'] }, hi: { greeting: ['तुम्हें मुझे ढूँढ़कर यहाँ नहीं आना चाहिए था। अभी नहीं।'], ordinary: ['हवेली में गीले काग़ज़ और पुराने चमेली के फूलों की गंध है।'], joke: ['मैं देवगाँव छोड़ना चाहती थी। बस कंडक्टर बोला, तुम्हारा टिकट पहले ही इस्तेमाल हो चुका है।'], gossip: ['रघुनाथ जानते हैं मेरा परिवार क्यों गया था। वह नहीं बताएँगे।'], directions: ['नौकरों की सीढ़ी पश्चिमी आँगन की दीवार के पीछे है।'], investigation: ['ख़त 17 जुलाई 1998 का है। उस पर तुम्हारे नाम का पता लिखा है।'], story: ['दूसरी पायल मेरे पास थी। पहली कुएँ के नीचे है। दोनों को मिलने मत देना।'] } } },
  { id: 'gopal', name: 'Gopal Kaka', title: 'Farmer', occupation: 'Rice farmer', personality: ['hardworking', 'superstitious', 'generous'], appearance: { color: 0x71814a, accent: 0xc4a36a, accessory: 'straw-hat' }, home: point(-196, 410), work: point(-180, 430), region: 'rice-fields', knowledge: ['fields', 'floods', 'forest-path'], relationships: ['Bhola: regular passenger', 'Kamla: sells his produce'], schedule: { day: 'work', sunset: 'home', night: 'home' }, dialogue: { en: { greeting: ['The paddy needs water, but not this much. Look at the bunds.', 'Come carefully. The field edge is slippery.'], ordinary: ['A farmer reads the sky before he reads a newspaper.', 'The frogs have gone quiet near the northern channel.'], joke: ['My scarecrow asked for a day off. Says the crows are too clever.'], gossip: ['The forest path floods from below, even when the river is low.'], directions: ['Take the bund path north, then follow the neem markers.'], investigation: ['I found footprints in the rice mud that stopped in the middle of a field.'], story: ['In 1998, the floodwater flowed uphill toward the temple. My father saw it.'] }, hi: { greeting: ['धान को पानी चाहिए, इतना नहीं। मेड़ देखो, पानी चढ़ रहा है।'], ordinary: ['किसान अख़बार से पहले आसमान पढ़ता है।'], joke: ['मेरा बिजूका छुट्टी माँग रहा था—कहता है कौवे बहुत चालाक हैं!'], gossip: ['जंगल का रास्ता नीचे से डूबता है, नदी कम हो तब भी।'], directions: ['खेत की मेड़ से उत्तर जाओ, फिर नीम के निशान पकड़ो।'], investigation: ['कीचड़ में पैरों के निशान मिले, जो खेत के बीच में आकर रुक गए।'], story: ['1998 में बाढ़ का पानी मंदिर की तरफ़ ऊपर चढ़ा था। मेरे पिता ने देखा।'] } } },
  { id: 'kamla', name: 'Kamla', title: 'Vegetable seller', occupation: 'Vegetable market vendor', personality: ['sharp', 'sociable', 'resourceful'], appearance: { color: 0x66844d, accent: 0xd6a45c, accessory: 'headscarf' }, home: point(11, -17), work: point(5.5, -17.5), region: 'village-centre', knowledge: ['market', 'meera-parcel', 'families'], relationships: ['Sita: friend', 'Gopal: supplier'], shop: { item: 'vegetable-bundle', label: 'Vegetable bundle', price: 25, stock: 6 }, schedule: { day: 'work', sunset: 'work', night: 'home' }, dialogue: { en: { greeting: ['Fresh gourds, tomatoes and greens. What are you cooking?', 'I know who buys what in this village. It is my business.'], ordinary: ['A good vegetable seller knows the weather and everybody’s auntie.', 'The market closes when the last basket is empty.'], joke: ['My tomatoes are rounder than the panchayat promises.'], gossip: ['Pappu left a parcel with me. Meera came back to collect it, but the parcel was lighter.'], directions: ['The school road runs west. The panchayat square is just north of here.'], investigation: ['The parcel held a school photograph and a brass key. I gave the key to Sita.'], story: ['Meera’s family bought vegetables for thirteen people. The house had only twelve shadows.'] }, hi: { greeting: ['ताज़ी लौकी, टमाटर और साग! आज क्या पकाएँगे?', 'इस गाँव में कौन क्या खरीदता है, मुझे सब पता है।'], ordinary: ['अच्छी सब्ज़ीवाली मौसम और सबकी मौसी को जानती है।'], joke: ['मेरे टमाटर पंचायत के वादों से ज़्यादा गोल हैं!'], gossip: ['पप्पू ने एक पार्सल मेरे पास रखा था। मीरा लेने आई, पर पार्सल हल्का था।'], directions: ['स्कूल की सड़क पश्चिम जाती है। पंचायत चौक यहीं उत्तर में है।'], investigation: ['पार्सल में स्कूल की तस्वीर और पीतल की चाबी थी। चाबी मैंने सीता को दी।'], story: ['मीरा के परिवार ने तेरह लोगों का सामान खरीदा था। घर में परछाइयाँ बारह थीं।'] } } },
  { id: 'chhotu', name: 'Chhotu', title: 'Barber', occupation: 'Barber', personality: ['playful', 'curious', 'discreet'], appearance: { color: 0x526b77, accent: 0xb7c1bd, accessory: 'towel' }, home: point(-10, -19), work: point(-5.5, -19.5), region: 'village-centre', knowledge: ['villagers', 'mansion', '1998'], relationships: ['Bhola: friend', 'Raghunath: regular customer'], shop: { item: 'barber-kit', label: 'Travel grooming kit', price: 30, stock: 4 }, schedule: { day: 'work', sunset: 'home', night: 'home' }, dialogue: { en: { greeting: ['Sit down. A haircut costs less than a secret.', 'Need a trim? I can make you look less like you walked out of a storm.'], ordinary: ['People tell barbers things they never tell their families.', 'Raghunath Kaka still asks for the same haircut he had forty years ago.'], joke: ['I cut hair, not curses. For those, try the temple.'], gossip: ['Bhola drove to the mansion last week and came back without his auto radio.'], directions: ['The old mansion lies beyond the western outskirts road.'], investigation: ['I trimmed a man’s hair who had no reflection in my mirror. He paid with a 1998 coin.'], story: ['There is a second family portrait hidden behind my shop mirror.'] }, hi: { greeting: ['बैठिए। बाल कटवाने का दाम किसी राज़ से कम है।'], ordinary: ['लोग नाई को ऐसी बातें बताते हैं जो घरवालों से नहीं कहते।'], joke: ['मैं बाल काटता हूँ, श्राप नहीं। उसके लिए मंदिर जाओ!'], gossip: ['भोला पिछले हफ़्ते हवेली गया था और ऑटो का रेडियो छोड़ आया।'], directions: ['पुरानी हवेली पश्चिमी रिहायशी सड़क के आगे है।'], investigation: ['एक आदमी के बाल काटे जिसकी परछाईं आईने में नहीं थी। उसने 1998 का सिक्का दिया।'], story: ['मेरी दुकान के आईने के पीछे परिवार की दूसरी तस्वीर छिपी है।'] } } },
  ...[
    ['lata', 'Lata', 'Weaver', 0x916b78, -4, -32], ['munna', 'Munna', 'Schoolboy', 0x577b8e, -318, -54], ['bansi', 'Bansi', 'Field hand', 0x7c7048, -170, 437], ['ravi', 'Ravi', 'Bus conductor', 0x7b6250, 8, -34],
  ].map(([id, name, title, color, x, z]) => ({ id, name, title, occupation: title, personality: ['ordinary', 'local', 'observant'], appearance: { color, accent: 0xb99b74, accessory: 'cloth' }, home: point(x + 2, z + 2), work: point(x, z), region: x < -100 ? 'rice-fields' : 'village-centre', knowledge: ['villagers'], relationships: [], schedule: { day: 'work', sunset: 'home', night: 'home' }, dialogue: { en: { greeting: [`Namaste. Quiet day in Devgaon, isn't it?`], ordinary: ['The weather has been strange this season.'], joke: ['If the rain gets any heavier, even the fish will ask for umbrellas.'], gossip: ['Everyone has a different story about the old well.'], directions: ['Follow the main road and ask at the next stall.'], investigation: ['I do not know much, but the old registers may help.'], story: ['Some stories are older than the people who tell them.'] }, hi: { greeting: ['नमस्ते। आज देवगाँव कुछ शांत है, है न?'], ordinary: ['इस मौसम में मौसम कुछ अजीब रहा है।'], joke: ['बारिश और तेज़ हुई तो मछलियाँ भी छाता माँगेंगी!'], gossip: ['पुराने कुएँ की कहानी हर कोई अलग बताता है।'], directions: ['मुख्य सड़क पकड़ो और अगले ठेले पर पूछो।'], investigation: ['मुझे ज़्यादा नहीं पता, पुराने रजिस्टर मदद कर सकते हैं।'], story: ['कुछ कहानियाँ उन्हें सुनाने वालों से भी पुरानी होती हैं।'] } } })),
]);

const TOPICS = ['greeting', 'ordinary', 'joke', 'gossip', 'directions', 'investigation', 'story'];
const PROTAGONIST_REACTIONS = Object.freeze({
  'CHAR-CARRY': { en: 'Raghunath Kaka says you do not back away when things get difficult.', hi: 'रघुनाथ काका कहते हैं कि मुश्किल समय में तुम पीछे नहीं हटते।' },
  'CHAR-TECHNO': { en: 'Mohan says you notice how things are put together.', hi: 'मोहन कहता है कि तुम चीज़ों की बनावट जल्दी समझ लेते हो।' },
  'CHAR-FLEET': { en: 'Bhola says you have a good eye for the roads around Devgaon.', hi: 'भोला कहता है कि तुम्हें देवगाँव के रास्तों की अच्छी समझ है।' },
  'CHAR-MYTHO': { en: 'Ramesh jokes that luck seems to arrive just before you do.', hi: 'रमेश मज़ाक करता है कि तुम्हारे आने से पहले ही किस्मत पहुँच जाती है।' },
  'CHAR-BBS': { en: 'Shankar appreciates how quietly you move around the temple.', hi: 'शंकर को अच्छा लगता है कि तुम मंदिर के आसपास कितनी शांति से चलते हो।' },
  'CHAR-AJJU-BHAI': { en: 'Raghunath Kaka says you keep your head when others panic.', hi: 'रघुनाथ काका कहते हैं कि दूसरों के घबराने पर भी तुम शांत रहते हो।' },
  'CHAR-LIVE-INSAAN': { en: 'Pappu says you can make a conversation out of anything.', hi: 'पप्पू कहता है कि तुम किसी से भी बात शुरू कर सकते हो।' },
  'CHAR-SMARTY': { en: 'Sita says you notice details the other visitors miss.', hi: 'सीता कहती है कि तुम वे बातें भी देख लेते हो जो दूसरे नहीं देखते।' },
});
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Stateful offline NPC simulation: authored knowledge, trust, suspicion, memory, schedules and trading. */
export class VillagePopulationSystem {
  constructor({ protagonistId = 'CHAR-CARRY', startingRupees = 100, savedState = null, onStateChange = null } = {}) {
    this.protagonistId = protagonistId; this.language = 'en'; this.rupees = startingRupees;
    this.inventory = new Map(); this.npcs = new Map(); this.elapsed = 0; this.phase = 'day';
    this.onStateChange = typeof onStateChange === 'function' ? onStateChange : null;
    this.obstacleNavigation = new NpcObstacleNavigation(); this.lastCheckpoint = 0;
    for (const profile of DEVGAON_NPCS) this.npcs.set(profile.id, { profile, stockRemaining: profile.shop?.stock ?? 0, visits: 0, trust: 0, suspicion: 0, memory: [], knowledge: new Set(profile.knowledge), relationship: [...profile.relationships], currentTopic: 0, target: { ...profile.work }, position: { ...profile.work }, route: [], routeIndex: 0, routeRefresh: 0, avoidPath: [], avoidIndex: 0, avoidRefresh: 0, avoidGoal: null, state: 'working' });
    if (savedState) this.restore(savedState);
  }
  setPersistenceHandler(handler) { this.onStateChange = typeof handler === 'function' ? handler : null; return Boolean(this.onStateChange); }
  #persist(reason) { this.onStateChange?.(this.serialize(), reason); }
  serialize() {
    return {
      version: 1, rupees: this.rupees, inventory: Object.fromEntries(this.inventory), phase: this.phase,
      language: this.language, elapsed: this.elapsed,
      residents: [...this.npcs.values()].map((npc) => ({
        id: npc.profile.id, stockRemaining: npc.stockRemaining, visits: npc.visits, trust: npc.trust,
        suspicion: npc.suspicion, memory: npc.memory.map((entry) => ({ ...entry })),
        knowledge: [...npc.knowledge], relationship: [...npc.relationship], currentTopic: npc.currentTopic,
        position: { ...npc.position }, target: { ...npc.target }, state: npc.state,
      })),
    };
  }
  restore(savedState) {
    if (!savedState || savedState.version !== 1 || typeof savedState !== 'object') return false;
    const finiteNumber = (value, fallback, min = 0, max = 1_000_000) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
    this.rupees = Math.floor(finiteNumber(savedState.rupees, this.rupees));
    this.language = ['en', 'hi'].includes(savedState.language) ? savedState.language : 'en';
    this.phase = ['day', 'sunset', 'storm', 'night', 'ending'].includes(savedState.phase) ? savedState.phase : 'day';
    this.elapsed = finiteNumber(savedState.elapsed, 0);
    const knownItems = new Set(DEVGAON_NPCS.filter((profile) => profile.shop).map((profile) => profile.shop.item));
    this.inventory.clear();
    for (const [item, quantity] of Object.entries(savedState.inventory ?? {})) {
      if (knownItems.has(item) && Number.isFinite(quantity) && quantity > 0) this.inventory.set(item, Math.floor(Math.min(9999, quantity)));
    }
    for (const resident of Array.isArray(savedState.residents) ? savedState.residents : []) {
      const npc = this.npcs.get(resident?.id); if (!npc) continue;
      const stockMax = npc.profile.shop?.stock ?? 0;
      npc.stockRemaining = Math.floor(finiteNumber(resident.stockRemaining, stockMax, 0, stockMax));
      npc.visits = Math.floor(finiteNumber(resident.visits, 0));
      npc.trust = finiteNumber(resident.trust, 0, 0, 100); npc.suspicion = finiteNumber(resident.suspicion, 0, 0, 100);
      npc.memory = (Array.isArray(resident.memory) ? resident.memory : []).filter((entry) => entry && typeof entry.topic === 'string').slice(-12).map((entry) => ({ ...entry }));
      npc.knowledge = new Set((Array.isArray(resident.knowledge) ? resident.knowledge : npc.profile.knowledge).filter((value) => typeof value === 'string').slice(0, 64));
      npc.relationship = (Array.isArray(resident.relationship) ? resident.relationship : npc.profile.relationships).filter((value) => typeof value === 'string').slice(0, 32);
      npc.currentTopic = Math.floor(finiteNumber(resident.currentTopic, 0));
      for (const key of ['position', 'target']) if (resident[key] && Number.isFinite(resident[key].x) && Number.isFinite(resident[key].z)) npc[key] = { x: finiteNumber(resident[key].x, 0, -1300, 1300), z: finiteNumber(resident[key].z, 0, -1300, 1300) };
      npc.position.y = 0; npc.route = []; npc.routeIndex = 0; npc.routeRefresh = 0; npc.avoidPath = []; npc.avoidIndex = 0; npc.avoidRefresh = 0;
      npc.state = ['working', 'returning-home', 'sleeping', 'avoiding-player'].includes(resident.state) ? resident.state : 'working';
    }
    this.lastCheckpoint = Math.floor(this.elapsed / 15);
    return true;
  }
  setLanguage(language) { if (!['en', 'hi'].includes(language)) throw new RangeError('Language must be en or hi.'); this.language = language; this.#persist('language'); return language; }
  setPhase(phase) { if (!['day', 'sunset', 'storm', 'night', 'ending'].includes(phase) || phase === this.phase) return; this.phase = phase; for (const npc of this.npcs.values()) { npc.target = { ...this.#routineTarget(npc.profile, phase) }; npc.avoidPath = []; npc.avoidIndex = 0; npc.avoidRefresh = 0; } this.#persist('phase'); }
  #routineTarget(profile, phase) {
    const routine = profile.schedule[phase] ?? profile.schedule.night;
    return routine === 'work' ? profile.work : profile.home;
  }
  #line(profile, topic, language, index) {
    const lines = profile.dialogue[language]?.[topic] ?? profile.dialogue.en[topic] ?? profile.dialogue.en.greeting;
    return lines[index % lines.length];
  }
  talk(id, { topic = null, language = this.language, protagonistId = this.protagonistId, phase = this.phase } = {}) {
    const npc = this.npcs.get(id); if (!npc) throw new RangeError(`Unknown Devgaon resident: ${id}`);
    if (!['en', 'hi'].includes(language)) throw new RangeError('Unsupported dialogue language.');
    const profile = npc.profile; const chosenTopic = topic ?? TOPICS[npc.currentTopic++ % TOPICS.length];
    if (!TOPICS.includes(chosenTopic)) throw new RangeError(`Unknown dialogue topic: ${chosenTopic}`);
    const nightGuard = ['storm', 'night'].includes(phase) && profile.schedule.night === 'home';
    if (nightGuard && chosenTopic !== 'greeting') {
      npc.suspicion = clamp(npc.suspicion + 2, 0, 100); this.#persist('night-warning');
      return { speaker: profile.name.toUpperCase(), text: language === 'hi' ? 'रात में यहाँ नहीं रुकना चाहिए। सुबह बात करेंगे।' : 'You should not be here at night. We can speak in the morning.', topic: 'warning', trust: npc.trust, suspicion: npc.suspicion, state: 'avoiding-player' };
    }
    let text = this.#line(profile, chosenTopic, language, npc.visits);
    const reaction = PROTAGONIST_REACTIONS[protagonistId];
    if (npc.visits === 0 && reaction) text += ` ${reaction[language]}`;
    if (chosenTopic === 'investigation' && npc.knowledge.size < 2) text = language === 'hi' ? 'मुझे इस बारे में कुछ पता नहीं। किसी और से पूछो।' : 'I do not know enough about that. Ask someone else.';
    if (chosenTopic === 'story' && npc.suspicion >= 5) text = language === 'hi' ? 'अभी इतना बताना ठीक नहीं होगा।' : 'It would not be wise to say more just now.';
    npc.visits += 1; npc.trust = clamp(npc.trust + (chosenTopic === 'greeting' || chosenTopic === 'ordinary' ? 1 : 0), 0, 100);
    npc.memory.push({ topic: chosenTopic, phase, language, protagonistId, at: this.elapsed }); if (npc.memory.length > 12) npc.memory.shift();
    if (chosenTopic === 'investigation' || chosenTopic === 'story') npc.suspicion = clamp(npc.suspicion + 1, 0, 100);
    if (chosenTopic === 'gossip' && npc.knowledge.has('families')) npc.knowledge.add('meera-parcel');
    this.#persist('conversation');
    return { speaker: profile.name.toUpperCase(), text, topic: chosenTopic, trust: npc.trust, suspicion: npc.suspicion, state: npc.state, knowledge: [...npc.knowledge] };
  }
  awardRupees(amount, reason = 'story reward') {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, balance: this.rupees };
    const awarded = Math.min(999999 - this.rupees, Math.floor(amount));
    if (awarded <= 0) return { ok: false, balance: this.rupees };
    this.rupees += awarded;
    this.#persist(`reward:${String(reason).slice(0, 48)}`);
    return { ok: true, awarded, balance: this.rupees };
  }

  purchase(npcId, itemId = null) {
    const npc = this.npcs.get(npcId); if (!npc) throw new RangeError(`Unknown Devgaon shopkeeper: ${npcId}`);
    const shop = npc.profile.shop; if (!shop) return { ok: false, text: 'This resident does not run a shop.' };
    const item = itemId ?? shop.item; if (item !== shop.item) return { ok: false, text: 'That item is not sold here.' };
    if (this.phase === 'night' || this.phase === 'storm') return { ok: false, text: 'The shop is closed for the night.' };
    if (npc.stockRemaining <= 0) return { ok: false, text: 'Sold out for today.' };
    if (this.rupees < shop.price) return { ok: false, text: `Not enough rupees. ${shop.price} needed; you have ${this.rupees}.`, balance: this.rupees };
    this.rupees -= shop.price; npc.stockRemaining -= 1; this.inventory.set(item, (this.inventory.get(item) ?? 0) + 1);
    npc.trust = clamp(npc.trust + 1, 0, 100); npc.memory.push({ topic: 'purchase', item, at: this.elapsed }); if (npc.memory.length > 12) npc.memory.shift();
    this.#persist('purchase');
    return { ok: true, text: `Bought ${shop.label} for ₹${shop.price}.`, item, quantity: this.inventory.get(item), balance: this.rupees, price: shop.price };
  }
  update(delta, phase = this.phase, navigation = null, sampleGroundHeight = () => 0, collisionWorld = null) {
    if (!Number.isFinite(delta) || delta < 0) throw new RangeError('Population delta must be non-negative.');
    this.elapsed += delta; if (phase !== this.phase) this.setPhase(phase);
    for (const npc of this.npcs.values()) {
      const routine = npc.profile.schedule[phase] ?? 'home'; npc.state = routine === 'work' ? 'working' : phase === 'night' || phase === 'storm' ? 'sleeping' : 'returning-home';
      const scheduledTarget = npc.target; const finalDistance = Math.hypot(scheduledTarget.x - npc.position.x, scheduledTarget.z - npc.position.z);
      npc.routeRefresh -= delta;
      if (navigation && npc.routeRefresh <= 0 && finalDistance > 24) {
        const from = navigation.nearestRegion(npc.position.x, npc.position.z); const to = navigation.nearestRegion(scheduledTarget.x, scheduledTarget.z);
        npc.route = from && to ? navigation.findRoute(from.id, to.id)?.points ?? [] : []; npc.routeIndex = 0; npc.routeRefresh = 8;
      }
      let moveTarget = scheduledTarget;
      if (finalDistance > 24 && npc.route.length) {
        while (npc.routeIndex < npc.route.length - 1 && Math.hypot(npc.route[npc.routeIndex][0] - npc.position.x, npc.route[npc.routeIndex][1] - npc.position.z) < 5) npc.routeIndex += 1;
        const lastWaypoint = npc.route.at(-1);
        if (npc.routeIndex === npc.route.length - 1 && lastWaypoint && Math.hypot(lastWaypoint[0] - npc.position.x, lastWaypoint[1] - npc.position.z) < 5) { npc.route = []; npc.routeIndex = 0; }
        else if (npc.routeIndex < npc.route.length) moveTarget = { x: npc.route[npc.routeIndex][0], z: npc.route[npc.routeIndex][1] };
      }

      if (collisionWorld && Math.hypot(moveTarget.x - npc.position.x, moveTarget.z - npc.position.z) > 0.8) {
        const clear = this.obstacleNavigation.segmentClear(npc.position, moveTarget, collisionWorld, sampleGroundHeight);
        const goalChanged = !npc.avoidGoal || Math.hypot(npc.avoidGoal.x - moveTarget.x, npc.avoidGoal.z - moveTarget.z) > 0.85;
        if (!clear && (goalChanged || npc.avoidRefresh <= 0 || npc.avoidIndex >= npc.avoidPath.length)) {
          npc.avoidPath = this.obstacleNavigation.findPath(npc.position, moveTarget, collisionWorld, sampleGroundHeight);
          npc.avoidIndex = 0; npc.avoidGoal = { ...moveTarget }; npc.avoidRefresh = 2.8;
        } else if (clear) { npc.avoidPath = []; npc.avoidIndex = 0; npc.avoidGoal = { ...moveTarget }; npc.avoidRefresh = 0; }
        else npc.avoidRefresh -= delta;
        while (npc.avoidIndex < npc.avoidPath.length - 1 && Math.hypot(npc.avoidPath[npc.avoidIndex].x - npc.position.x, npc.avoidPath[npc.avoidIndex].z - npc.position.z) < 0.8) npc.avoidIndex += 1;
        if (npc.avoidPath.length && npc.avoidIndex < npc.avoidPath.length) moveTarget = npc.avoidPath[npc.avoidIndex];
      }

      const dx = moveTarget.x - npc.position.x; const dz = moveTarget.z - npc.position.z; const distance = Math.hypot(dx, dz);
      if (distance > 0.12) {
        const step = Math.min(distance, (npc.state === 'returning-home' ? 1.15 : 0.75) * delta);
        const deltaX = dx / distance * step; const deltaZ = dz / distance * step;
        if (collisionWorld) {
          const resolved = collisionWorld.moveCapsule(npc.position, deltaX, deltaZ, this.obstacleNavigation.height, this.obstacleNavigation.radius);
          npc.position.x = resolved.x; npc.position.z = resolved.z;
          if (resolved.collidedX || resolved.collidedZ) npc.avoidRefresh = 0;
        } else { npc.position.x += deltaX; npc.position.z += deltaZ; }
      }
      npc.position.y = sampleGroundHeight(npc.position.x, npc.position.z);
    }
    const checkpoint = Math.floor(this.elapsed / 15);
    if (checkpoint > this.lastCheckpoint) { this.lastCheckpoint = checkpoint; this.#persist('autosave-checkpoint'); }
    return this.snapshot();
  }
  get(id) { const npc = this.npcs.get(id); return npc ? { ...npc, profile: npc.profile, memory: [...npc.memory], knowledge: new Set(npc.knowledge), relationship: [...npc.relationship] } : null; }
  snapshot() { return { count: this.npcs.size, phase: this.phase, language: this.language, rupees: this.rupees, inventory: Object.fromEntries(this.inventory), residents: [...this.npcs.values()].map((npc) => ({ id: npc.profile.id, name: npc.profile.name, state: npc.state, trust: npc.trust, suspicion: npc.suspicion, visits: npc.visits, position: { ...npc.position }, target: { ...npc.target }, memoryCount: npc.memory.length })) }; }
}

export function validateVillagePopulation(profiles = DEVGAON_NPCS) {
  const ids = new Set(); const names = new Set();
  for (const profile of profiles) {
    if (!profile.id || ids.has(profile.id)) throw new Error(`Duplicate or missing resident id: ${profile.id}`);
    if (!profile.name || names.has(profile.name)) throw new Error(`Duplicate or missing resident name: ${profile.name}`);
    ids.add(profile.id); names.add(profile.name);
    if (!profile.home || !profile.work || !profile.dialogue?.en || !profile.dialogue?.hi || !profile.schedule?.day || !profile.schedule?.night) throw new Error(`Incomplete resident profile: ${profile.id}`);
  }
  return { count: profiles.length, named: profiles.filter((profile) => !['lata', 'munna', 'bansi', 'ravi'].includes(profile.id)).length, uniqueIds: ids.size };
}
