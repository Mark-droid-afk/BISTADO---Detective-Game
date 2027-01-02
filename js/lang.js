// Case text in English, casual Tagalog and Taglish. Menu and website words are in words.js.
import { misremembers } from './rules.js';
import { TOWN_CASES } from './towncases.js';
import { MURDER_CASES } from './murdercases.js';
import { NEW_CASES } from './newcases.js';
import { PLACES, SCENES } from './content.js';

export const LANGUAGES = { en:'English', tl:'Tagalog', taglish:'Taglish' };
let current = 'en';
export const setLanguage = code => { current = Object.hasOwn(LANGUAGES, code) ? code : 'en'; };

// Each entry is [English, Tagalog, Taglish]. {x} is filled in by t().
const TEXT = {
  compare:['Compare', 'Paghambingin', 'Compare'], pinned:['Pinned statements', 'Mga naka-pin', 'Pinned statements'], unpin:['Unpin', 'Alisin ang pin', 'Unpin'],
  noPins:['Tap the pin on a statement to keep it here.', 'Pindutin ang pin sa isang sagot para mapunta rito.', 'Tap mo ang pin sa statement para mapunta rito.'],
  undoLabel:['Undo label', 'Ibalik ang marka', 'Undo label'],
  stampRight:['Guilty', 'Huli ka', 'Huli ka'], stampWrong:['Wrong call', 'Sablay', 'Mali ang call'],
  // Why a wrong accusation failed.
  whyBacked:['{mate} says {name} was with them at the {place}, and what {name} noticed matches the Facts. Nothing breaks that story.', 'Sabi ni {mate}, kasama niya si {name} sa {place}, at tugma sa totoo ang napansin ni {name}. Walang butas ang kuwento.', 'Sabi ni {mate}, kasama niya si {name} sa {place}, at match sa Facts ang napansin ni {name}. Walang butas ang story.'],
  whyWitness:['{name} really was alone at the {place}, and noticed things correctly. Someone else used {name} as an alibi.', 'Mag-isa talaga si {name} sa {place}, at tama ang napansin niya. May ibang gumamit sa kaniya bilang alibi.', 'Mag-isa talaga si {name} sa {place}, at tama ang napansin niya. May ibang gumamit sa kanya as alibi.'],
  whyAlone:['{name} was alone, but being alone is not a crime. Nobody claims to have been with them, and what they noticed is true.', 'Mag-isa nga si {name}, pero hindi krimen ang mag-isa. Walang nagsasabing kasama siya, at totoo ang napansin niya.', 'Mag-isa nga si {name}, pero hindi crime ang mag-isa. Walang nag-claim na kasama siya, at true ang napansin niya.'],
  whyMuddled:['{name} did get a detail wrong, but {mate} was with them the whole time and says so. A shaky memory is not guilt.', 'Nagkamali nga ng detalye si {name}, pero kasama niya si {mate} buong oras at pinatotohanan iyon. Hindi kasalanan ang malabong alaala.', 'Mali nga ang isang detail ni {name}, pero kasama niya si {mate} the whole time at confirmed ’yon. Hindi guilty ang malabo lang ang memory.'],
  whySecret:['{name} did lie about being with {mate}. But what {name} noticed is true, so they really were at the {place}. The lie hid something else.', 'Nagsinungaling nga si {name} na kasama niya si {mate}. Pero totoo ang napansin niya, kaya nandoon talaga siya sa {place}. Iba ang itinatago niya.', 'Nag-lie nga si {name} na kasama niya si {mate}. Pero true ang napansin niya, kaya nandoon talaga siya sa {place}. Iba ang tinatago niya.'],
  whyCover:['{name} is covering for a friend, but what {name} noticed is true. The one who did it could not get the details right.', 'May pinagtatakpan si {name}, pero totoo ang napansin niya. Ang totoong may gawa, hindi makuha ang tamang detalye.', 'May kino-cover si {name}, pero true ang napansin niya. ’Yung totoong gumawa, hindi makuha ang tamang details.'],
  sayBacked:['“I was not on my own. Ask {mate}, and check what I told you.”', '“Hindi ako nag-iisa. Tanungin mo si {mate}, at i-check mo ang sinabi ko.”', '“Hindi ako mag-isa. Ask mo si {mate}, tapos i-check mo ang sinabi ko.”'],
  sayAlone:['“I had nobody with me, and I said so. I did not make anything up.”', '“Wala akong kasama, at sinabi ko naman. Wala akong inimbento.”', '“Wala akong kasama, at sinabi ko naman. Wala akong inimbento.”'],
  sayMuddled:['“Did I get that wrong? My memory is bad, but I never left {mate}’s side.”', '“Nagkamali ba ako? Makakalimutin ako, pero hindi ako humiwalay kay {mate}.”', '“Mali ba ako? Makakalimutin ako, pero hindi ako umalis sa tabi ni {mate}.”'],
  saySecret:['“Fine! {mate} was not with me. I was {secret}, and I did not want anyone to know.”', '“Sige na! Hindi ko kasama si {mate}. {secret} ako noon, ayoko lang malaman ng iba.”', '“Fine! Hindi ko kasama si {mate}. {secret} ako that time, ayoko lang may makaalam.”'],
  sayCover:['“Think what you like. I will not drop a friend, but I did not do it.”', '“Bahala ka. Hindi ko ilalaglag ang kaibigan ko, pero hindi ako ang gumawa.”', '“Bahala ka. Hindi ko ilalaglag ang friend ko, pero hindi ako ang gumawa.”'],
  failNone:['You showed nothing, so this settles nothing.', 'Wala kang ipinakita, kaya walang napatunayan.', 'Wala kang pinakita, kaya walang na-prove.'],
  failWeak:['That statement does not prove anything about {name}.', 'Walang napatunayan ang salaysay na iyon tungkol kay {name}.', 'Walang pino-prove ang statement na ’yon about kay {name}.'],
  failReason:['The reason you gave does not fit that statement.', 'Hindi tugma sa salaysay ang dahilan mo.', 'Hindi match sa statement ang reason mo.'],
  failCompany:['A wrong detail is not enough on this level, because honest people misremember. Show that the story about company is false.', 'Kulang ang maling detalye sa level na ito, dahil nagkakamali rin ang mga tapat. Ipakitang hindi totoo kung sino ang kasama.', 'Kulang ang wrong detail sa level na ’to, kasi nagkakamali rin ang honest. Ipakita mong hindi totoo kung sino ang kasama.'],
  failBoth:['One clue is not enough on this level. Bring both: a broken alibi and a false detail.', 'Kulang ang isang ebidensya sa level na ito. Dalawa ang dalhin: sirang alibi at maling detalye.', 'Kulang ang isang clue sa level na ’to. Dalawa dapat: broken alibi at false detail.'],
  nowCleared:['{name} is now marked as cleared.', 'Na-markahan nang walang sala si {name}.', 'Cleared na si {name}.'],
  proofTwo:['Second proof', 'Pangalawang patunay', 'Second proof'],
  proofTwoNote:['This level needs a broken alibi and a false detail. Choose the other one.', 'Kailangan sa level na ito ng sirang alibi at maling detalye. Piliin ang isa pa.', 'Kailangan sa level na ’to ng broken alibi at false detail. Piliin mo ’yung isa pa.'],
  onlyOne:['I only have one', 'Isa lang ang mayroon ako', 'Isa lang meron ako'],
  rulesTitle:['Rules of this case', 'Patakaran ng kasong ito', 'Rules ng case na ’to'],
  rule_plain:['Only the culprit lies. One good proof closes the case.', 'Ang may sala lang ang nagsisinungaling. Isang matibay na patunay, sarado na ang kaso.', 'Culprit lang ang nagli-lie. Isang solid na proof, closed na ang case.'],
  rule_muddled:['Someone honest will get a detail wrong. Only a broken alibi convicts.', 'May isang tapat na magkakamali ng detalye. Sirang alibi lang ang makapagpapatunay.', 'May honest na magkakamali ng detail. Broken alibi lang ang makaka-convict.'],
  rule_secret:['An honest mistake, and an innocent person hiding a secret. Bring two proofs: alibi and detail.', 'May tapat na nagkakamali, at may inosenteng may itinatago. Dalawang patunay: alibi at detalye.', 'May honest mistake, at may innocent na may secret. Dalawang proof: alibi at detail.'],
  rule_cover:['A friend is covering for the culprit, so the alibi looks solid. Find who else was there, then bring two proofs.', 'May kaibigang nagtatakip sa may sala, kaya mukhang matibay ang alibi. Hanapin kung sino pa ang nandoon, saka magdala ng dalawang patunay.', 'May friend na nagko-cover sa culprit, kaya mukhang solid ang alibi. Hanapin kung sino pa ang nandoon, tapos dalawang proof.'],
  coverPair:['Afterwards {culprit} claimed to have been at the {place} with {friend}, and {friend} backed the story. {loner} was there alone and saw neither of them.', 'Pagkatapos, sinabi ni {culprit} na nasa {place} siya kasama si {friend}, at sinang-ayunan ito ni {friend}. Mag-isa roon si {loner} at wala siyang nakita sa dalawa.', 'After that, sabi ni {culprit} nasa {place} siya with {friend}, at sinakyan ’yon ni {friend}. Mag-isa si {loner} doon at wala siyang nakitang isa sa kanila.'],
  howOthers:['Who else was not straight', 'Sino pa ang hindi tapat', 'Sino pa ang hindi straight'],
  howMistakes:['Why your accusations failed', 'Bakit sablay ang mga bintang mo', 'Bakit nag-fail ang accusations mo'],
  catchCompany:['A wrong detail was not enough here. Ask {loner} who was with them.', 'Hindi sapat dito ang maling detalye. Itanong kay {loner} kung sino ang kasama niya.', 'Hindi enough dito ang wrong detail. I-ask si {loner} kung sino ang kasama niya.'],
  catchBoth:['Two proofs were needed: ask {loner} who was with them, and check what {culprit} noticed against the Facts.', 'Dalawang patunay ang kailangan: itanong kay {loner} kung sino ang kasama niya, at itapat sa mga totoo ang napansin ni {culprit}.', 'Dalawang proof ang kailangan: i-ask si {loner} kung sino ang kasama niya, at i-check sa Facts ang napansin ni {culprit}.'],
  neededProof:['It was {name}, but you accused without proof.', 'Si {name} nga, pero wala kang ipinakitang patunay.', 'Si {name} nga, pero wala kang proof.'],
  wrongReason:['Right person and a useful statement, but the reason did not fit it.', 'Tama ang tao at ang sinabi niya, pero hindi tugma ang dahilan mo.', 'Tama ang person at statement, pero hindi match ang reason.'],
  weakProof:['Right person, but that statement does not prove it.', 'Tama ang tao, pero hindi iyon patunay.', 'Tama ang person, pero hindi proof ’yon.'],
  youHeard:['You heard this', 'Narinig mo ito', 'Narinig mo ’to'], youMissed:['You never asked this', 'Hindi mo ito naitanong', 'Hindi mo ’to na-ask'],
  falseSight:['This was false. The truth: {truth}.', 'Hindi ito totoo. Ang totoo: {truth}.', 'False ’to. Ang totoo: {truth}.'],
  lonerTruth:['This was true, so {name} lied about company.', 'Totoo ito, kaya nagsinungaling si {name} tungkol sa kasama.', 'True ’to, kaya nag-lie si {name} tungkol sa kasama.'],
  culprit:['The culprit', 'Ang salarin', 'Ang culprit'],
  confess:['“All right. You got me. I should have kept my story simple.”', '“Sige na, huli na ako. Dapat simple lang ang kuwento ko.”', '“Fine, huli na ako. Dapat simple lang ang story ko.”'],
  gloat:['“Too bad, detective. I was sure you would work it out.”', '“Sayang, detektib. Akala ko mahuhuli mo ako.”', '“Sayang, detective. Akala ko mahuhuli mo ako.”'],
  how:['What really happened', 'Ang totoong nangyari', 'Ano talaga ang nangyari'],
  howWhy:['Why', 'Bakit', 'Bakit'], howDid:['What they did', 'Ang ginawa', 'Ang ginawa'], howCover:['The cover story', 'Ang palusot', 'Ang palusot'],
  howSlip:['The slip', 'Ang pagkakamali', 'Ang mistake'], howCatch:['How to catch it', 'Paano sana mahuhuli', 'Paano sana mahuli'],
  coverText:['Afterwards {culprit} claimed to have been at the {place} with {loner}. {loner} was there alone and never saw {culprit}.', 'Pagkatapos, sinabi ni {culprit} na nasa {place} siya kasama si {loner}. Mag-isa roon si {loner} at hindi nakita si {culprit}.', 'After that, sabi ni {culprit} nasa {place} siya with {loner}. Mag-isa lang si {loner} doon at di nakita si {culprit}.'],
  slipText:['Never having been there, {culprit} had to guess: “{lie}”. In fact, {truth}.', 'Dahil wala naman doon, nanghula si {culprit}: “{lie}”. Ang totoo, {truth}.', 'Dahil wala naman doon, nanghula si {culprit}: “{lie}”. Ang totoo, {truth}.'],
  catchText:['Ask {culprit} “What did you notice?” and check it against the Facts, or ask {loner} who was with them.', 'Itanong kay {culprit} ang “Ano ang napansin mo?” at itapat sa mga totoo, o itanong kay {loner} kung sino ang kasama niya.', 'I-ask si {culprit} ng “Ano’ng napansin mo?” at i-check sa Facts, o i-ask si {loner} kung sino ang kasama niya.'],
  yourNotes:['Your notes', 'Mga tala mo', 'Notes mo'], whoLies:['Who is lying?', 'Sino ang nagsisinungaling?', 'Sino’ng nagsisinungaling?'],
  clash:['Highlighted statements clash with a fact or with each other.', '’Yung naka-highlight, hindi tugma sa totoo o sa sinabi ng iba.', '’Yung naka-highlight, hindi match sa facts o sa isa’t isa.'],
  quitAsk:['Quit this case? It will be recorded as quit.', 'Iiwan mo na? Malilista ito na iniwan mo.', 'Quit ka na? Mare-record ’to as quit.'],
  hintText:['{name} has been checked and is innocent. It cost one question.', 'Nasuri na si {name} at wala siyang sala. Nagastos ang isang tanong.', 'Na-check na si {name}, innocent siya. Minus one question.'],
  and:['and', 'at', 'at'],
  briefing:['case briefing', 'detalye ng kaso', 'case briefing'],
  date:['Date', 'Petsa', 'Date'], time:['Time of incident', 'Oras ng pangyayari', 'Time ng incident'], place:['Place', 'Lugar', 'Place'],
  six:['Six people were still on campus. Each one says where they were. One of them did it.', 'Anim pa ang naiwan sa school. May kanya-kanyang kuwento kung nasaan sila. Isa sa kanila ang may gawa.', 'Six pa ang naiwan sa campus. Sinasabi nila kung nasaan sila. Isa sa kanila ang gumawa.'],
  sixTown:['Six people were still around. Each one says where they were. One of them did it.', 'Anim pa ang naiwan sa paligid. May kanya-kanyang kuwento kung nasaan sila. Isa sa kanila ang may gawa.', 'Six pa ang naiwan sa paligid. Sinasabi nila kung nasaan sila. Isa sa kanila ang gumawa.'],
  murderCase:['Murder case', 'Kaso ng pagpatay', 'Murder case'],
  confessMurder:['“Yes. It was me. I thought nobody would ever check my story.”', '“Oo. Ako nga. Akala ko walang magsusuri sa kuwento ko.”', '“Oo. Ako nga. Akala ko walang mag-che-check ng story ko.”'],
  gloatMurder:['“You had me in front of you, detective. And you let me walk away.”', '“Nasa harap mo na ako, detektib. At pinakawalan mo ako.”', '“Nasa harap mo na ako, detective. At pinakawalan mo ako.”'],
  townCase:['Town case', 'Kaso sa bayan', 'Town case'], schoolCase:['School case', 'Kaso sa paaralan', 'School case'],
  clears:['A torn note clears {names}.', 'Ayon sa punit na papel, walang sala sina {names}.', 'May punit na note: cleared sina {names}.'],
  noClues:['No early clues this time.', 'Walang paunang palatandaan ngayon.', 'Walang early clue this time.'],
  see:['See the suspects', 'Tingnan ang mga suspek', 'Tingnan ang suspects'],
  suspects:['Suspects', 'Mga suspek', 'Suspects'], facts:['Facts', 'Mga totoo', 'Facts'],
  factsNote:['True between {time}. Every honest statement agrees with these.', 'Totoo ito mula {time}. Dapat tugma rito ang sagot ng tapat.', 'True ’to between {time}. Dapat match dito ang sagot ng honest.'],
  at:['At the {place}, {detail}.', 'Sa {place}, {detail}.', 'Sa {place}, {detail}.'],
  says:['Says: {place}', 'Sabi niya: {place}', 'Sabi: {place}'],
  cleared:['Cleared', 'Walang sala', 'Cleared'], unlabelled:['Not labelled', 'Walang marka', 'Walang label'],
  interrogate:['Interrogate', 'Kausapin', 'I-interrogate'], accuse:['Accuse', 'Ituro', 'I-accuse'],
  board:['Evidence board', 'Evidence board', 'Evidence board'], hint:['Hint', 'Pahiwatig', 'Hint'], quit:['Quit case', 'Iwan ang kaso', 'Quit case'],
  release:['Release', 'Pakawalan', 'Release'], statements:['Statements', 'Usapan', 'Statements'],
  ask:['Ask', 'Magtanong', 'Magtanong'], talk:['Talk (free)', 'Kausapin (libre)', 'Kausapin (free)'], decide:['Decide', 'Desisyon', 'Decide'],
  who:['Who was with you?', 'Sino ang kasama mo?', 'Sino’ng kasama mo?'], notice:['What did you notice?', 'Ano ang napansin mo?', 'Ano’ng napansin mo?'],
  asked:['Asked', 'Naitanong na', 'Asked na'], one:['1 question', '1 tanong', '1 question'],
  where:['Where were you?', 'Nasaan ka?', 'Nasaan ka?'], deny:['Did you do it?', 'Ikaw ba ang gumawa?', 'Ikaw ba?'],
  friend:['Who do you know here?', 'Sino ang kakilala mo rito?', 'Sino’ng kakilala mo rito?'], feel:['How do you feel?', 'Kumusta ang pakiramdam mo?', 'Okay ka lang?'],
  press:['Press them', 'Kulitin mo', 'I-pressure'], showFacts:['Show the facts', 'Ipakita ang mga totoo', 'Show the facts'], showItem:['Show item', 'Ipakita ang gamit', 'Show item'],
  label:['Label: {label}', 'Marka: {label}', 'Label: {label}'], tell:['Tell them', 'Sabihin sa kanya', 'Sabihin sa kanya'],
  none:['none', 'wala', 'none'], Clear:['Clear', 'Malinis', 'Clear'], '50-50':['50-50', '50-50', '50-50'], Suspect:['Suspect', 'Kahina-hinala', 'Suspicious'],
  start:['Ask a question to start the conversation.', 'Magtanong para simulan ang usapan.', 'Magtanong para magsimula ang usapan.'],
  pressure:['Pressure', 'Tensyon', 'Pressure'],
  with:['I was with {name}.', 'Kasama ko si {name}.', 'Kasama ko si {name}.'], alone:['I was alone.', 'Mag-isa lang ako.', 'Mag-isa lang ako.'],
  wasAt:['I was at the {place}.', 'Nasa {place} ako.', 'Nasa {place} ako.'], isFriend:['{name} is my friend.', 'Kaibigan ko si {name}.', 'Friend ko si {name}.'],
  marking:['I’m marking you “{label}”.', 'Mamarkahan kitang “{label}”.', 'Ima-mark kitang “{label}”.'],
  thanks:['Thank you!', 'Salamat!', 'Thank you!'], askMore:['Then ask me more.', 'Magtanong ka pa.', 'Ask me more, then.'], wrongMe:['You’re wrong about me.', 'Mali ka sa akin, uy.', 'Mali ka sa akin, promise.'],
  hiding:['I think you’re hiding something.', 'May itinatago ka yata.', 'Parang may tinatago ka.'],
  items:['Items', 'Mga gamit', 'Items'], found:['Item found', 'May nakitang gamit', 'May nahanap na item'],
  receipt:['A receipt shows {name} is innocent.', 'Ipinapakita ng resibo na walang sala si {name}.', 'Ayon sa receipt, innocent si {name}.'],
  lace:['An ID lace with {name}’s initial was found near the scene. It proves nothing.', 'May ID lace na may inisyal ni {name} malapit sa pinangyarihan. Wala itong pinatutunayan.', 'May ID lace na may initial ni {name} malapit sa scene. Hindi ito proof.'],
  photo:['A time-stamped photo confirms: at the {place}, {detail}.', 'Kinukumpirma ng litratong may oras: sa {place}, {detail}.', 'Confirmed ng photo na may timestamp: sa {place}, {detail}.'],
  showed:['Look at this.', 'Tingnan mo ito.', 'Look at this.'],
  seeTold:['See? I told you it wasn’t me.', 'Kita mo? Sabi ko sa iyo, hindi ako.', 'See? Sabi ko sa ’yo, hindi ako.'],
  notMine:['That isn’t mine.', 'Hindi sa akin iyan.', 'Hindi akin ’yan.'], soWhat:['And what does that prove?', 'Ano ang pinatutunayan niyan?', 'So, ano’ng proof niyan?'],
  accuseWho:['Accuse {name}?', 'Si {name} ba talaga?', 'I-accuse si {name}?'], chooseProof:['Choose your proof.', 'Pumili ng patunay.', 'Pumili ng proof.'],
  noProof:['You have not collected any proof yet.', 'Wala ka pang nakukuhang patunay.', 'Wala ka pang proof.'],
  bluff:['Accuse without proof (lose 1 life)', 'Ituro nang walang patunay (bawas 1 buhay)', 'I-accuse kahit walang proof (minus 1 life)'],
  whyThem:['Why {name}?', 'Bakit si {name}?', 'Bakit si {name}?'],
  whyCompany:['Their story about who was with them does not hold.', 'Hindi totoo ang sinabi niya kung sino ang kasama niya.', 'Hindi match ang sinabi niyang kasama niya.'],
  whyDetail:['A detail they noticed is false.', 'Mali ang detalyeng sinabi niyang napansin niya.', 'False ang detail na sinabi niya.'],
  whyNervous:['They look nervous.', 'Mukha siyang kinakabahan.', 'Mukha siyang kabado.'],
  wrongProof:['That doesn’t prove it.', 'Hindi iyan patunay.', 'Hindi ’yan proof.'], noProofUsed:['You accused without proof.', 'Nagturo ka nang walang patunay.', 'Nag-accuse ka nang walang proof.'],
  lostLife:['You lost a life, and {name} is upset. The others trust you less.', 'Nabawasan ka ng buhay at nagtampo si {name}. Bumaba ang tiwala ng iba.', 'Bawas ka ng life at upset si {name}. Less na ang trust ng iba.'],
  solved:['Case solved', 'Nalutas ang kaso', 'Case solved'], escaped:['The culprit got away', 'Nakatakas ang salarin', 'Nakatakas ang culprit'],
  did:['{name} did it', 'Si {name} ang may gawa', 'Si {name} ang may gawa'],
  alibi:['The false alibi', 'Ang pekeng alibi', 'Ang fake alibi'], alibiText:['{culprit} claimed to be with {loner}. {loner} was alone.', 'Sinabi ni {culprit} na kasama niya si {loner}. Mag-isa si {loner}.', 'Sabi ni {culprit}, kasama niya si {loner}. Mag-isa pala si {loner}.'],
  strings:['Red, solid: where they say they were. Gold, dashed: who they say was with them. Blue, dotted: your own strings (tie the same two again to remove).', 'Pula, buo: kung nasaan daw sila. Ginto, putol-putol: kung sino ang kasama nila. Asul, tuldok: sarili mong tali (itali ulit para alisin).', 'Red, solid: kung nasaan daw sila. Gold, dashed: sino ang kasama nila. Blue, dotted: sarili mong string (i-tie ulit para alisin).'],
  turn:['Turn: {name}', 'Turno: {name}', 'Turn ni {name}'], passTo:['Pass the device to {name}', 'Iabot ang device kay {name}', 'Pass mo na kay {name}'],
  ready:['I’m {name}, continue', 'Ako si {name}, magpatuloy', 'Ako si {name}, continue'], passTurn:['Pass turn', 'Ipasa ang turno', 'Pass turn'],
  outNow:['{name} accused wrongly and is out.', 'Sablay ang turo ni {name}, kaya tanggal na.', 'Mali ang accuse ni {name}, out na.'],
  winner:['{name} cracked the case!', 'Nalutas ni {name} ang kaso!', 'Na-solve ni {name} ang case!'],
  trust:['Trust', 'Tiwala', 'Trust'], open:['Open', 'Bukas', 'Open'], guarded:['Guarded: may dodge your question', 'Maingat: baka umiwas sumagot', 'Guarded: baka umiwas'], closed:['Closed: will not answer', 'Sarado: hindi sasagot', 'Closed: hindi sasagot'],
  trustTip:['Friendly talk wins trust back. Pressing and accusing lose it.', 'Bumabalik ang tiwala sa mahinahong usapan. Nababawasan ito sa panggigipit at pagbibintang.', 'Babalik ang trust sa friendly talk. Bawas kapag nag-press o nag-accuse.'],
  profile:['Suspect profile', 'Profile ng suspek', 'Suspect profile'],
  noteTitle:['Good to know: this is not evidence', 'Tandaan: hindi ito ebidensya', 'Good to know: hindi ito evidence'],
  noteBody:['This is only a story about the person. It does not show who did it. To catch the liar, compare what they say with the Facts.', 'Kuwento lang ito tungkol sa tao. Hindi nito sinasabi kung sino ang may gawa. Para mahuli ang sinungaling, ikumpara ang sinabi nila sa mga Totoo.', 'Background story lang ito. Hindi nito sinasabi kung sino ang gumawa. Para mahuli ang liar, i-compare ang sagot nila sa Facts.'],
  newItem:['New evidence unlocked', 'May bagong ebidensya', 'New evidence unlocked'], exhibit:['Exhibit {letter}', 'Ebidensya {letter}', 'Exhibit {letter}'], take:['Add to case', 'Isama sa kaso', 'Add sa case'],
  stub:['Half a receipt, bought away from the scene during the incident. Only one letter of the name can be read: {letter}.', 'Kalahating resibo na binili malayo sa pinangyarihan noong oras ng insidente. Isang letra lang ng pangalan ang mabasa: {letter}.', 'Half na receipt, binili malayo sa scene during the incident. Isang letter lang ng name ang readable: {letter}.'],
  blurry:['A blurry photo taken at the {place}. Compare what people there say with the facts.', 'Malabong litrato na kuha sa {place}. Ikumpara sa mga totoo ang sinasabi ng mga naroon.', 'Blurry photo sa {place}. I-compare sa facts ang sinasabi ng mga nandoon.'],
  mightBe:['That might be mine. So what?', 'Baka akin iyan. Ano ngayon?', 'Baka akin ’yan. So?'],
  move:['Move pins', 'Ilipat ang pin', 'Move pins'], tie:['Tie string', 'Magtali', 'Tie string'], undo:['Undo string', 'Bawiin ang tali', 'Undo string'], reset:['Reset board', 'I-reset', 'Reset board'],
  myMark:['My mark', 'Marka ko', 'Mark ko'], noteOn:['Note on {name}', 'Tala kay {name}', 'Note kay {name}'],
  heard:['{n} of {total} statements heard', '{n} sa {total} salaysay ang narinig', '{n} of {total} statements na ang narinig'],
  switch:['Switch suspect', 'Magpalit ng suspek', 'Switch suspect'],
  detail:['The false detail', 'Ang maling detalye', 'Ang false detail'], detailText:['{culprit}’s story: at the {place}, {lie}. In fact, {truth}.', 'Ayon kay {culprit}, sa {place}, {lie}. Ang totoo, {truth}.', 'Sabi ni {culprit}, sa {place}, {lie}. Actually, {truth}.'],
};

const index = () => Object.keys(LANGUAGES).indexOf(current);
export function t(key, values = {}) {
  return TEXT[key][index()].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

// Free-talk replies. Picked at random, never based on who the culprit is.
const LINES = {
  accused:[['Hey! That is not fair. I did nothing!', 'Me? You have got the wrong person.', 'Are you serious? Check your facts again.'],
    ['Hoy! Hindi naman tama ’yan. Wala akong ginawa!', 'Ako? Mali ang pinagbibintangan mo.', 'Seryoso ka? Balikan mo ang mga ebidensya mo.'],
    ['Hoy! Unfair naman ’yan. Wala akong ginawa!', 'Ako? Wrong person ka, promise.', 'Seryoso ka ba? I-check mo ulit ang facts mo.']],
  evade:[['I’d rather not say yet. You haven’t given me a reason to trust you.','Why should I tell you that? You keep looking at me like I did it.','Maybe later. Right now I’m not comfortable talking to you.'],
    ['Ayoko munang sabihin. Parang wala ka namang tiwala sa akin, eh.','Bakit ko sasabihin sa ’yo? Kung makatingin ka, parang ako na agad.','Mamaya na siguro. Hindi pa ako komportableng kausap ka.'],
    ['Ayoko muna sabihin. Parang wala ka namang trust sa akin, eh.','Why should I tell you? Kung makatingin ka, parang ako na agad.','Later na lang. Hindi pa ako comfortable kausap ka.']],
  shut:[['… I have nothing to say to you.','I am not answering that. Ask somebody else.'],
    ['… Wala akong sasabihin sa ’yo.','Hindi ko sasagutin ’yan. Iba na lang ang tanungin mo.'],
    ['… Wala akong sasabihin sa ’yo.','Di ko sasagutin ’yan. Mag-ask ka na lang sa iba.']],
  deny:[['No. It wasn’t me. You can check my story as many times as you want.','Of course not! I wouldn’t even know where to start.','Why would I? I have nothing to gain and a lot to lose.'],
    ['Hindi ako ’yon. Kahit ilang beses mo pang i-check ang kuwento ko.','Siyempre hindi! Ni hindi ko nga alam kung paano gagawin ’yon.','Bakit ko naman gagawin ’yon? Wala akong mapapala, malalagot pa ako.'],
    ['Hindi ako, promise. Kahit ilang beses mo pa i-check ang story ko.','Of course not! Hindi ko nga alam kung paano gawin ’yon.','Why would I? Wala akong mapapala, malalagot pa ako.']],
  feel:[['I’m fine. I just want this cleared up so we can all go home.','A bit nervous, honestly. I’ve never been questioned like this before.','Tired of all these questions. It has been a really long afternoon.'],
    ['Ayos lang. Gusto ko lang matapos ’to para makauwi na tayong lahat.','Medyo kinakabahan, sa totoo lang. Ngayon lang ako natanong nang ganito.','Pagod na ako sa mga tanong. Ang haba na ng hapong ’to.'],
    ['Okay lang. Gusto ko lang ma-clear ’to para makauwi na tayo.','Medyo kabado, honestly. First time kong ma-question nang ganito.','Pagod na ako sa questions. Super haba ng afternoon na ’to.']],
  press:[['Check the facts, detective. Pushing me won’t change what I saw.','You have nothing on me. Raising your voice doesn’t make it proof.'],
    ['Tingnan mo ang mga totoo, detektib. Kahit kulitin mo ako, ’yun pa rin ang nakita ko.','Wala ka namang laban sa akin. Kahit magtaas ka ng boses, hindi ’yan patunay.'],
    ['Check mo ang facts, detective. Kahit i-pressure mo ako, same pa rin ang nakita ko.','Wala kang proof against me. Kahit sumigaw ka pa, hindi ’yan evidence.']],
  stall:[['Um… what was the question again? Sorry, my head is all over the place.','Let me think. It was a long day, and everything is getting mixed up.'],
    ['Ha… ano nga ulit ang tanong? Sorry, lutang ako.','Teka, isipin ko muna. Ang haba ng araw, nagkakahalo na sa utak ko.'],
    ['Wait, ano ulit ’yon? Sorry, lutang ako.','Let me think muna. Super haba ng day, nagkakahalo na sa utak ko.']],
  blame:[['Have you asked {name}? Just saying. I’d hear that story twice.','I’d look at {name} if I were you. But you didn’t hear that from me.'],
    ['Natanong mo na ba si {name}? Sinasabi ko lang. Pakinggan mo nang dalawang beses ang kuwento niya.','Kung ako sa ’yo, si {name} ang titingnan ko. Pero wala kang narinig sa akin, ha.'],
    ['Na-ask mo na ba si {name}? Just saying. Pakinggan mo twice ang story niya.','Kung ako sa ’yo, si {name} ang i-check ko. Pero wala kang narinig sa akin, ha.']],
  refuse:[['I’m done talking for now. Give me some space.','No comment. You’ve pushed me far enough.'],
    ['Ayoko na munang magsalita. Pahinga naman.','Wala akong masasabi. Sobra ka na, eh.'],
    ['Ayoko na muna mag-talk. Space naman, please.','No comment. Sobra ka na, eh.']],
  wary:[['After what you just did? No. I don’t want to be your next guess.','You accuse people too quickly. I’m not going to help you do that to me.'],
    ['Pagkatapos ng ginawa mo? Ayoko. Baka ako naman ang hulaan mo.','Ang bilis mong magbintang. Hindi kita tutulungang gawin ’yan sa akin.'],
    ['After ng ginawa mo? No way. Baka ako naman ang hulaan mo.','Ang bilis mong mag-accuse. Hindi kita i-help na gawin ’yan sa akin.']],
  where:[['I was at the {place}. That’s the whole truth, you can write it down.','I was at the {place}. I didn’t go anywhere you should worry about.'],
    ['Nasa {place} ako. ’Yun ang totoo, isulat mo pa.','Nasa {place} ako. Wala akong ibang pinuntahan na dapat mong ikabahala.'],
    ['Nasa {place} ako. ’Yun ang truth, isulat mo pa.','Nasa {place} ako. Wala akong ibang pinuntahan, don’t worry.']],
  friend:[['{name} is my friend. We talk almost every day.','I’m closest to {name}. You can ask what kind of person I am.'],
    ['Kaibigan ko si {name}. Halos araw-araw kaming nagkukuwentuhan.','Si {name} ang pinaka-close ko. Itanong mo pa kung anong klaseng tao ako.'],
    ['Friend ko si {name}. Halos everyday kami nag-uusap.','Si {name} ang pinaka-close ko. Ask mo pa kung anong klaseng tao ako.']],
};

// Extra sentences around an answer. They only show personality: nothing here names a time,
// place, thing or person that could prove or disprove anything, and the choice never looks
// at who the culprit is.
const OPENERS = {
  Shy:['Um… okay.','Uhm… sige.','Uhm… okay.'],
  Joker:['That’s easy.','Ang dali naman.','Easy lang ’yan.'],
  Competitive:['Sure, I remember.','Sige, tanda ko ’yan.','Sure, I remember.'],
  Kind:['Happy to help.','Sige, tutulong ako.','Sure, help kita.'],
  Strict:['All right.','Sige.','Okay, fine.'],
  Dramatic:['Oh, wow. Okay.','Hay naku. Sige.','OMG, okay.'],
};
const CLOSERS = {
  with:[['We didn’t do anything strange.','You can ask {name} about it too.','I’m not making this up.'],
    ['Wala naman kaming ginawang kakaiba.','Puwede mo ring tanungin si {name}.','Hindi ko ’to inimbento, ha.'],
    ['Wala naman kaming ginawang weird.','Puwede mo ring i-ask si {name}.','Hindi ko ’to gawa-gawa, ha.']],
  alone:[['Nobody was keeping me company, I’m sure of that.','I know how that sounds, but it’s the truth.','I didn’t think I would need anyone to back me up.'],
    ['Wala akong kasama, sigurado ako diyan.','Alam kong ang hina pakinggan, pero ’yun ang totoo.','Hindi ko naman akalaing kakailanganin ko ng saksi.'],
    ['Wala akong kasama, sure ako diyan.','Alam kong sus pakinggan, pero ’yun ang totoo.','Hindi ko naman in-expect na need ko ng witness.']],
  see:[['It stuck in my head for some reason.','I’m pretty sure about that.','Don’t ask me why I remember it.'],
    ['Ewan ko ba, tumatak sa isip ko.','Medyo sigurado ako diyan.','Huwag mo nang itanong bakit ko natandaan.'],
    ['Ewan ko ba, tumatak sa mind ko.','Pretty sure ako diyan.','Don’t ask me kung bakit ko natandaan.']],
};
const hash = text => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, name) => values[name]);

export function line(kind, values = {}) {
  const list = LINES[kind][index()];
  return list[Math.floor(Math.random() * list.length)].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

// [truth, lie] in Tagalog and Taglish. English comes from content.js.
const DETAILS = {
  canteen:[['turon na lang ang natira', 'may itinitindang siomai'], ['turon na lang ang left', 'may siomai pa']],
  library:[['sira ang aircon', 'napakalamig'], ['sira ang aircon', 'super lamig']],
  gym:[['may praktis ng volleyball', 'walang tao'], ['may volleyball practice', 'empty']],
  garage:[['basketbol ang nasa radyo', 'may love song na tumutugtog'], ['basketball ang nasa radio', 'may love song na nagpe-play']],
  garden:[['tulog ang aso', 'tahol nang tahol ang aso'], ['tulog ang dog', 'kahol nang kahol ang dog']],
  lobby:[['kumakain ang guwardiya', 'nagtsetsek ng ID ang guwardiya'], ['kumakain ang guard', 'nagche-check ng ID ang guard']],
};
// The time and item clues: [time, item], each as [Tagalog, Taglish] pairs of [truth, lie].
const MORE = {"canteen": [[["ibinaba ang shutter sa umpisa pa lang", "nakabukas ang shutter hanggang dulo"], ["ibinaba ang shutter sa start pa lang", "open ang shutter hanggang end"]], [["may pulang payong sa tabi ng counter", "may itim na bag sa tabi ng counter"], ["may red na payong sa tabi ng counter", "may black na backpack sa tabi ng counter"]]], "library": [[["umalis ang librarian sa kalagitnaan", "umalis na ang librarian bago pa magsimula"], ["umalis ang librarian sa gitna", "umalis na ang librarian before pa mag-start"]], [["may atlas na naiwang bukas", "may diksiyonaryong naiwang bukas"], ["may atlas na naiwang open", "may dictionary na naiwang open"]]], "gym": [[["nagpraktis hanggang sa dulo", "tumigil ang praktis sa umpisa pa lang"], ["nag-practice hanggang end", "nag-stop ang practice sa start pa lang"]], [["may dilaw na tuwalya sa upuan", "may berdeng dyaket sa upuan"], ["may yellow na towel sa bench", "may green na jacket sa bench"]]], "garage": [[["dumating ang trak sa kalagitnaan", "nakaalis na ang trak bago pa magsimula"], ["dumating ang delivery truck sa gitna", "wala na ang delivery truck before pa mag-start"]], [["may asul na timba sa tabi ng pinto", "may hagdan sa tabi ng pinto"], ["may blue na timba sa tabi ng door", "may ladder sa tabi ng door"]]], "garden": [[["bumukas ang sprinkler sa umpisa", "sa dulo lang bumukas ang sprinkler"], ["nag-on ang sprinklers sa start", "sa end lang nag-on ang sprinklers"]], [["nakataob ang regadera", "nakatusok ang pala sa lupa"], ["nakataob ang watering can", "may shovel na nakatusok sa soil"]]], "lobby": [[["sa dulo lang binuksan ang ilaw", "bukas na ang ilaw mula umpisa"], ["sa end lang in-on ang lights", "naka-on na ang lights from the start"]], [["may kahon ng tisa sa mesa", "may bulaklak sa mesa"], ["may box ng chalk sa desk", "may bouquet sa desk"]]]};
const detail = (place, which, kind = 'detail') => {
  const i = which === 'truth' ? 0 : 1;
  const found = PLACES.find(p => p.name === place);
  if (current === 'en') return kind === 'detail' ? found[which] : found[kind][i];
  const language = current === 'tl' ? 0 : 1;
  return kind === 'detail' ? DETAILS[place][language][i] : MORE[place][kind === 'time' ? 0 : 1][language][i];
};
export const truthOf = (place, kind) => detail(place, 'truth', kind);
export const lieOf = (place, kind) => detail(place, 'lie', kind);
export const factOf = (place, kind) => t('at', { place, detail:truthOf(place, kind) });

// `full` is how a suspect says it in the room; without it, just the claim (board, proof list).
export function statement(game, note, full = false) {
  const suspect = game.suspects[note.suspect];
  const place = suspect.place.name;
  const claim = note.type === 'who'
    ? (suspect.mate ? t('with', { name:suspect.mate.name }) : t('alone'))
    : t('at', { place, detail: misremembers(game, suspect) ? lieOf(place, game.clue) : truthOf(place, game.clue) });
  if (!full) return claim;
  const seed = hash(`${suspect.name}|${note.type}|${game.incident}|${place}`);
  const closers = CLOSERS[note.type === 'see' ? 'see' : suspect.mate ? 'with' : 'alone'][index()];
  // A short opener only on the first kind of question, so answers do not all start the same way.
  const opener = note.type === 'who' ? OPENERS[suspect.profile.trait][index()] : '';
  return [opener, claim, fill(closers[seed % closers.length], { name:suspect.mate?.name })].filter(Boolean).join(' ');
}

// [title, story] per incident, in Tagalog and Taglish.
const STORIES = {
  'Someone hid the class bell.':[['May nagtago ng kampana ng klase.', 'Nasa mesa ng guro ang kampana nang matapos ang huling klase. Pagkuha ng pangulo ng klase nang 4:30, laso na lang ang natira.'], ['May nagtago ng class bell.', 'Nasa table ni teacher ang bell after last period. Pagkuha ng class president ng 4:30, ribbon na lang ang natira.']],
  'Someone ate the leche flan.':[['May kumain ng leche flan.', 'Pinalalamig ang leche flan para sa salusalo ng mga guro. Pagsapit ng 4:00, nasa lababo na ang tray, ubos at malagkit pa.'], ['May kumain ng leche flan.', 'Nagpapalamig ang leche flan para sa party ng teachers. Pag 4:00, nasa sink na ang tray, ubos at sticky pa.']],
  'Someone swapped the raffle tickets.':[['May nagpalit ng mga tiket sa ripa.', 'Selyado ang kahon bago ang bunutan. Pagbukas, puro numerong walang bumili ang laman.'], ['May nag-swap ng raffle tickets.', 'Sealed ang box bago ang draw. Pagbukas, puro numbers na walang bumili ang laman.']],
  'Someone let the goat into the office.':[['May nagpapasok ng kambing sa opisina.', 'Nakakandado ang opisina habang may pulong. May nagbukas ng pinto sa gilid, at kinain ng kambing ang kalahati ng mga report card.'], ['May nagpapasok ng goat sa office.', 'Naka-lock ang office during meeting. May nagbukas ng side door, at kinain ng goat ang half ng report cards.']],
  'Someone deleted the group thesis.':[['May nagbura ng thesis ng grupo.', 'Naka-save sa computer ang huling kopya isang araw bago ang pasahan. Pagsapit ng 6:00, walang laman ang folder pati recycle bin.'], ['May nag-delete ng group thesis.', 'Naka-save ang final file one day before deadline. Pag 6:00, empty ang folder pati recycle bin.']],
  'Someone broke the school projector.':[['May nakasira ng projector ng paaralan.', 'Gumagana ang projector sa ensayo. Bago ang palabas, nakita itong nasa sahig at basag ang lente.'], ['May sumira ng school projector.', 'Okay pa ang projector sa rehearsal. Bago ang film showing, nasa floor na ito at crack ang lens.']],
  'The treasurer’s safe was emptied.':[['Nalimas ang kaha ng ingat-yaman.', 'Binilang at ikinandado ang kita sa tiket ng foundation night. Pagbalik ng ingat-yaman, bukas ang kaha at walang gasgas.'], ['Nalimas ang safe ng treasurer.', 'Binilang at ni-lock ang ticket money ng foundation night. Pagbalik ng treasurer, open ang safe at walang scratch.']],
  'The night watchman’s logbook went missing.':[['Nawala ang logbook ng bantay sa gabi.', 'Tuloy pa ang foundation night nang hanapin ng bantay ang logbook niya. Bukas ang drawer at wala na ang libro.'], ['Nawala ang logbook ng night watchman.', 'Ongoing pa ang foundation night nang hanapin ni kuya guard ang logbook niya. Bukas ang drawer at wala na.']],
};
for (const [, , , , [title], tl, taglish] of [...NEW_CASES, ...TOWN_CASES]) STORIES[title] = [tl, taglish];
for (const [, , , [title], tl, taglish] of MURDER_CASES) STORIES[title] = [tl, taglish];
export function story(incident) {
  const own = SCENES[incident];
  if (own?.title) return { title:own.title, text:own.story }; // a case the player wrote
  const [title, text] = current === 'en' ? [incident, SCENES[incident].story] : STORIES[incident][current === 'tl' ? 0 : 1];
  return { title, text };
}

// Pick one of [English, Tagalog, Taglish], for text kept next to its own data.
export const pickText = list => list[index()];
export const speechCode = () => current === 'en' ? 'en-US' : 'fil-PH';
