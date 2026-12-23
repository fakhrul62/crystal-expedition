import type { ToolName } from '../sim/sim';

export interface Slide {
  world: number;                                                   // background palette 1..5
  sprites: { f: string; x: number; y: number; s?: number; flip?: boolean }[]; // x,y in % of the picture
  who?: string; text: string;
}
const wren = (x = 30, flip = false) => ({ f: 'hero_s0', x, y: 62, s: 7, flip });
const star = (x = 62) => ({ f: 'ico_compass', x, y: 46, s: 5 });

export const CUTSCENES: Record<string, Slide[]> = {
  intro: [
    { world: 5, sprites: [{ f: 'ico_compass', x: 50, y: 50, s: 9 }], text: 'For twenty years the brass compass sat in a drawer, pointing at nothing.' },
    { world: 1, sprites: [{ f: 'ico_page', x: 50, y: 50, s: 8 }], text: 'It had belonged to Odile Calloway, mapmaker, who walked into the jungle looking for a place called the Hollow Sun and never walked out.' },
    { world: 5, sprites: [wren(34), star(64)], text: 'On the morning her granddaughter Wren turned sixteen, the needle moved.' },
    { world: 5, sprites: [wren(34), star(64)], who: 'ECHO', text: 'Ah. There you are. You took your time.' },
    { world: 5, sprites: [wren(34), star(64)], who: 'WREN', text: '...Compasses do not talk.' },
    { world: 5, sprites: [wren(34), star(64)], who: 'ECHO', text: 'This one is called the Lodestar and it does little else. Five sockets. Five Heartstones. One very old mistake. Shall we?' },
    { world: 1, sprites: [wren(40), { f: 'w1_boulder', x: 70, y: 66, s: 6 }], text: 'The needle pointed south, toward the Emerald Ruins. Wren packed a satchel, a pencil, and a great deal of nerve.' },
  ],
  w1: [
    { world: 1, sprites: [wren(36), star(62)], text: 'The Emerald Ruins. Once the kingdom of Vael. Now mostly roots.' },
    { world: 1, sprites: [wren(36), star(62)], who: 'ECHO', text: 'Mind the stones. Vael built its ceilings out of things that wanted to be floors.' },
  ],
  b1: [
    { world: 1, sprites: [{ f: 'boss1_0', x: 50, y: 48, s: 5 }], text: 'The Root Warden folded back into the soil it was grown from, and left something warm and green behind.' },
    { world: 1, sprites: [wren(36), { f: 'gem1', x: 62, y: 46, s: 6 }], who: 'ECHO', text: 'The Verdant Heart. That is one. Warm, is it not? They always were.' },
    { world: 1, sprites: [wren(36), star(62)], who: 'WREN', text: 'They? You have held one before.' },
    { world: 2, sprites: [wren(36), star(62)], who: 'ECHO', text: '...Look. A boat. And crates on the dock, stamped with a gold V. We are not the only ones collecting.' },
  ],
  w2: [
    { world: 2, sprites: [wren(36), star(62)], text: 'The Tidewrights wrote everything down, then built their library below the waterline.' },
    { world: 2, sprites: [wren(36), star(62)], who: 'ECHO', text: 'Scholars. Hold your breath, little... hold your breath, Wren.' },
  ],
  b2: [
    { world: 2, sprites: [{ f: 'boss2_0', x: 50, y: 48, s: 5 }], text: 'The Tide Eel sank into its own ink. In the silt where it had coiled lay the second Heartstone.' },
    { world: 2, sprites: [wren(36), { f: 'ico_page', x: 62, y: 48, s: 6 }], text: 'In the last dry room of the Archive, a readers\' ledger lay open. The final entry was twenty years old: "Odile C., admitted."' },
    { world: 2, sprites: [wren(36), star(62)], who: 'WREN', text: 'She was here. Echo, she was HERE.' },
    { world: 3, sprites: [wren(36), star(62)], text: 'The Lodestar said nothing. Far to the east, on the flank of a volcano, the Gilded Company\'s lamps were already burning.' },
  ],
  w3: [
    { world: 3, sprites: [wren(30), { f: 'w3_hunter0', x: 68, y: 60, s: 7, flip: true }], who: 'BARON VANE', text: 'Miss Calloway! The Gilded Company will pay handsomely for that compass. The Hollow Sun will light the world gold again!' },
    { world: 3, sprites: [wren(36), star(62)], who: 'ECHO', text: 'It lit the world once. Ask Vael how that went.' },
  ],
  b3: [
    { world: 3, sprites: [{ f: 'boss3_0', x: 50, y: 48, s: 5 }], text: 'The Forge Colossus cooled where it stood. Inside its furnace, still glowing, sat the Ember Heart.' },
    { world: 3, sprites: [wren(30), { f: 'w3_hunter0', x: 68, y: 60, s: 7, flip: true }], who: 'BARON VANE', text: 'Keep your pebbles. I have drills. I shall simply dig down to it.' },
    { world: 3, sprites: [wren(36), star(62)], who: 'WREN', text: 'Echo. How do you know where the door is?' },
    { world: 4, sprites: [wren(36), star(62)], who: 'ECHO', text: 'Because I am the one who closed it.' },
  ],
  w4: [
    { world: 4, sprites: [wren(36), star(62)], text: 'Frost Hollow. A city asleep inside a glacier. The builders of the Sun came north to forget what they had made.' },
    { world: 4, sprites: [wren(36), star(62)], who: 'ECHO', text: 'Step lightly. Ice remembers every push.' },
  ],
  b4: [
    { world: 4, sprites: [{ f: 'boss4_0', x: 50, y: 48, s: 5 }], text: 'The Glacier Matriarch cracked like a bell. In the meltwater: the Rime Heart, and a campsite twenty years frozen.' },
    { world: 4, sprites: [wren(36), { f: 'ico_page', x: 62, y: 48, s: 6 }], text: 'A tin cup. A surveyor\'s chain. A map signed O.C. with a route into the Hollow Sun, and no route back.' },
    { world: 4, sprites: [wren(36), star(62)], who: 'WREN', text: 'She meant to stay.' },
    { world: 4, sprites: [wren(36), star(62)], who: 'ECHO', text: 'Someone had to hold the governor shut, little wren. The Sun does not go out. It only waits.' },
    { world: 4, sprites: [wren(36), star(62)], who: 'WREN', text: '...Grandmother?' },
    { world: 5, sprites: [wren(36), star(62)], who: 'ECHO', text: 'What would fit in a compass. The rest of me is still at my post. And Vane has just broken through the roof.' },
  ],
  w5: [
    { world: 5, sprites: [wren(36), star(62)], text: 'The Hollow Sun. An engine the size of a mountain, hung in the dark beneath the world.' },
    { world: 5, sprites: [wren(36), star(62)], who: 'ECHO', text: 'Vane\'s drills have shaken the anchors loose. In here, down is negotiable.' },
  ],
  ending: [
    { world: 5, sprites: [{ f: 'boss5_0', x: 50, y: 48, s: 5 }], text: 'The Engine ground to a halt. Baron Vane\'s golden light guttered, flickered, and went out with a sound like a dropped coin.' },
    { world: 5, sprites: [wren(36), { f: 'gem1', x: 62, y: 46, s: 6 }], text: 'Five Heartstones. Five sockets. And two rings to set them in: one to light the Sun, one to bank it.' },
    { world: 5, sprites: [wren(36), star(62)], who: 'ECHO', text: 'You know which. You read my handwriting.' },
    { world: 1, sprites: [wren(50)], text: 'Wren set them in the governor. The Hollow Sun sighed down to an ember: warm enough for roots, too gentle to burn.' },
    { world: 5, sprites: [wren(34), { f: 'hero_s0', x: 66, y: 62, s: 7, flip: true }], text: 'A door that had been held shut for twenty years opened by itself. An old woman with ink on her fingers stepped out, blinking.' },
    { world: 5, sprites: [wren(34), { f: 'hero_s0', x: 66, y: 62, s: 7, flip: true }], who: 'ODILE', text: 'You took your time.' },
    { world: 5, sprites: [wren(34), { f: 'hero_s0', x: 66, y: 62, s: 7, flip: true }], who: 'WREN', text: 'Compasses do not talk.' },
    { world: 1, sprites: [{ f: 'ico_compass', x: 50, y: 50, s: 9 }], text: 'The Lodestar\'s needle, for the first time in twenty years, pointed nowhere in particular. It was finally allowed to.  THE END' },
  ],
};

export const PAGES: Record<string, { title: string; text: string }> = {
  '1-S1': { title: 'Day 3', text: 'The ruins sing at dusk. Not birds: the stones. The guides refuse to camp inside the walls. I have paid them double and they still refuse.' },
  '1-S2': { title: 'Day 9', text: 'Found a mural: five hearts set in a ring around a sun with no face. Under it, in Vaelic: WE MADE THE MORNING AND IT DID NOT LOVE US.' },
  '1-S3': { title: 'Day 14', text: 'The compass woke today. I do not think I am holding it. I think it is holding me, the way one holds a child\'s hand at a crossing.' },
  '2-S1': { title: 'The Catalogue', text: 'The Tidewrights recorded the Sun\'s first lighting. Crops in a week. Fruit in winter. Then page after page left blank, and after the blanks, water.' },
  '2-S2': { title: 'A Letter', text: 'A man named Vane has written to the Society asking for my notes. He signs with a gold seal. I have burned the letter and, to be thorough, the envelope.' },
  '2-S3': { title: 'Correction', text: 'They did not flood the Archive to hide it. They flooded it to cool it.' },
  '3-S1': { title: 'The Moulds', text: 'The Foundry cast the Sun\'s ribs. Every mould is cracked from the inside. Whatever they poured did not want a shape.' },
  '3-S2': { title: 'A Dream', text: 'I keep dreaming of my daughter\'s child, not yet born. In the dream she is holding my compass and scolding it. I wake up laughing, and then not.' },
  '3-S3': { title: 'Weights', text: 'Heartstones are not keys. I had that wrong. They are weights on a scale. Five on one side to light it. Five on the other to bank it.' },
  '4-S1': { title: 'North', text: 'The builders walked north until the cold was louder than their guilt. I understand them better than I would like.' },
  '4-S2': { title: 'The Kettle', text: 'The governor is failing. I heard it from here, three hundred miles off, like a kettle in another room. Someone will have to hold it by hand.' },
  '4-S3': { title: 'For Wren', text: 'If you are reading this, little wren, I am sorry about the birthdays. I have left you the Lodestar, and whatever of me would fit inside it.' },
  '5-S1': { title: 'Inside', text: 'Down is a matter of opinion here. I have dropped my pencil four times and found it on the ceiling.' },
  '5-S2': { title: 'Twenty Years', text: 'It is not so long. I count the turns of the great wheel and tell it stories. It likes the one about the mapmaker who got lost on purpose.' },
  '5-S3': { title: 'Hurry', text: 'Someone is drilling. Not you: you would knock. Hurry, please. But look at everything on the way. It is all so beautiful, and I want to hear you describe it.' },
};

export const TOOL_INFO: Record<ToolName, { name: string; icon: string; desc: string }> = {
  compass: { name: 'Lodestar Needle', icon: 'ico_compass', desc: 'The needle on your screen now points to the nearest crystal, then to the exit.' },
  hammer: { name: 'Mason\'s Hammer', icon: 'hammer', desc: 'Press ACT to smash cracked walls and stun or squash creatures in front of you.' },
  hook: { name: 'Grappling Hook', icon: 'hookhead', desc: 'Face an open lane and press ACT: grabs crystals and keys, pulls boulders and bombs toward you.' },
  charm: { name: 'Diving Charm', icon: 'ico_charm', desc: 'A Tidewright trinket. You no longer need to come up for air.' },
  frost: { name: 'Frost Hammer', icon: 'frosthammer', desc: 'Your hammer now freezes creatures into blocks you can push, drop and slide.' },
  pulse: { name: 'Gravity Pulse', icon: 'ico_pulse', desc: 'Press the second button (X) to flip which way boulders and crystals fall.' },
};
