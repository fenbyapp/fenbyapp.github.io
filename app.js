const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

// Names and comments are the ones from the app.
const ISLES = {
  pine_camp: { name: 'Red Pine Camp', sub: 'A warm campfire and pine-scented trails', fill: '#96a14f', finds: [
    ['Golden Pinecone', 'It sparkled in the sun. I swear it winked at me!'],
    ['Mossy Tea Stone', 'Perfect for sitting down with a cup of tea. So soft!'],
    ['Firefly Lantern', 'A tiny firefly lives inside. I named it Pip.'],
    ['Red Leaf Badge', 'The reddest leaf in the forest. I’ll wear it proudly.'],
    ['Campfire Match', 'There’s only one. I’m saving it for a very special night.'],
    ['Jar of Pine Sap', 'Smells amazing! But my paws are still sticky.']] },
  snow_cabin: { name: 'Snowy Fox Cabin', sub: 'Hot cocoa under the northern lights', fill: '#cee6f9', finds: [
    ['Ice Crystal Bell', 'It sings tiny songs when the wind blows. Listen!'],
    ['Cinnamon Cocoa Mug', 'Still warm! I took a sip. You won’t tell, right?'],
    ['North Star Map', 'I’ll never get lost with this. Or maybe I will, and it’ll be fun.'],
    ['Snow Fox Statue', 'It looks like me, but with smaller ears. I think.'],
    ['Ball of Wool', 'Someone was very patient with this. My turn to wind it.'],
    ['Bottled Northern Light', 'The sky is dancing in there. I couldn’t bear to open it.']] },
  sakura_woods: { name: 'Sakura Woods', sub: 'Drifting pink petals and a quiet pond', fill: '#afc771', finds: [
    ['Sakura Teacup', 'A petal fell in. The tea got even better!'],
    ['Rose Quartz Pebble', 'It feels warm in my paw. I’ll share it with you.'],
    ['Bamboo Wind Chime', 'Tick tick tock! The calmest sound in the woods.'],
    ['Cherry Blossom Crown', 'I made myself a crown. Your fox-jesty has arrived.'],
    ['Pond Frog Stone', 'I thought it was a frog. It’s a rock. I said hi anyway.'],
    ['Origami Crane', 'Fold a thousand and your wish comes true. One down!']] },
  amber_canyon: { name: 'Fennec Dunes', sub: 'An amber sunset and a starry oasis', fill: '#fdbd51', finds: [
    ['Sun Amber', 'Like a sunset trapped inside. It glows so warmly.'],
    ['Oasis Date', 'So sweet! I saved one just for you.'],
    ['Ancient Compass Piece', 'It doesn’t point north. I think it points home.'],
    ['Hourglass Necklace', 'The sand falls so slowly. I guess we’re in no hurry.'],
    ['Desert Rose Crystal', 'A rose made of sand! It will never wilt, promise.'],
    ['Starry Caravan Lantern', 'Travelers used it to follow the stars.']] },
  star_castle: { name: 'Star Cloud Castle', sub: 'A fairytale island above the clouds', fill: '#d7b8ec', finds: [
    ['Cloud Puff Pillow', 'I fell asleep in three seconds. A new record!'],
    ['Midnight Meteor Dust', 'I sprinkled a pinch and my tail started to glow!'],
    ['Moonlight Crown', 'It only shines at night. Mysterious, just like me.'],
    ['Rainbow Ladder', 'I didn’t reach the top, but what a view!'],
    ['Star Wish Box', 'I made a wish. If I tell you, it won’t come true!'],
    ['Shooting Star Feather', 'Not from a bird, from a star. It’s as light as air.']] },
};

/* ---- The adventure in the hero ---- */
const hero = $('#hero'), chest = $('#chest'), bubble = $('#bubble'), go = $('#go'), bar = $('#energy-bar'), tripBar = $('#trip-bar');
const routines = $$('.routine', hero);
const poses = { idle: $('.p-idle'), walk: $('.p-walk'), jump: $('.p-jump') };
const TRIPS = [['pine_camp', 0], ['snow_cabin', 5], ['sakura_woods', 4], ['amber_canyon', 2], ['star_castle', 5]];
let trip = 0, jumpFile, jumps = 0;

const state = s => { hero.classList.remove('day', 'walking', 'found'); hero.classList.add(s); };
const show = name => {
  for (const [n, el] of Object.entries(poses)) el.classList.toggle('on', n === name);
  hero.classList.toggle('jumping', name === 'jump');
};

// The big animations load after the page is ready, so the first view stays light.
const loadPoses = () => {
  if (still || jumpFile) return;
  poses.walk.src = 'img/fox-walk.webp';
  jumpFile = fetch('img/fox-jump.webp').then(r => r.blob()).catch(() => null);
};
addEventListener('load', () => setTimeout(loadPoses, 600));

async function jump() {
  if (still) return;
  loadPoses();
  const mine = ++jumps, file = await jumpFile;
  if (!file || mine !== jumps) return;
  // A fresh address makes the animation start at its first frame.
  const url = URL.createObjectURL(file);
  poses.jump.src = url;
  try { await poses.jump.decode(); } catch { /* shown as soon as it is ready */ }
  if (mine !== jumps || hero.classList.contains('walking')) return;
  show('jump');
  await wait(1640);
  if (mine === jumps && !hero.classList.contains('walking')) show('idle');
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function energy() {
  const done = routines.filter(b => b.getAttribute('aria-pressed') === 'true').length;
  bar.style.setProperty('--v', done / 3 * 100);
  $('#energy').textContent = `${done * 15}/45`;
  go.disabled = done < 3;
  go.textContent = done < 3 ? 'Check off all three' : 'Let’s go!';
  bubble.textContent = ['Hi! What small thing did you do today?', 'Yay! That gave me energy.', 'One more and I’m off!', 'I’m full of energy! Let’s explore!'][done];
}

for (const b of routines) b.addEventListener('click', () => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  b.setAttribute('aria-pressed', 'true');
  energy(); jump();
  if (!go.disabled) go.focus({ preventScroll: true });
});

go.addEventListener('click', async () => {
  const [isle, n] = TRIPS[trip++ % TRIPS.length], [name, says] = ISLES[isle].finds[n];
  $('#find-art').src = `img/find-${isle}-${n}.webp`;
  $('#found-where').textContent = `Found at ${ISLES[isle].name}`;
  $('#found-name').textContent = name;
  $('#found-says').textContent = says;
  jumps++;
  state('walking');
  const fox = poses.idle.getBoundingClientRect();
  if (fox.top < 0 || fox.bottom > innerHeight) poses.idle.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
  if (!still) {
    show('walk');
    // The chest stands on the path, so it comes closer exactly as fast as the ground.
    // It starts behind the card on wide screens and off the left side on phones.
    const speed = 57.8 * fox.width / 205.6, box = chest.getBoundingClientRect(), card = $('.board').getBoundingClientRect();
    const from = card.top < box.top ? card.right : 0;
    const ms = Math.max(3400, (box.right - from) / speed * 1000);
    tripBar.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }], { duration: ms, fill: 'forwards' });
    await chest.animate([{ transform: `translateX(${-speed * ms / 1000}px)` }, { transform: 'none' }], ms).finished;
    show('idle');
    await wait(260);
  }
  chest.classList.add('open');
  state('found');
  jump();
  $('#found-name').focus({ preventScroll: true });
});

$('#again').addEventListener('click', () => {
  chest.classList.remove('open');
  for (const b of routines) b.setAttribute('aria-pressed', 'false');
  jumps++; show('idle'); state('day'); energy();
  routines[0].focus({ preventScroll: true });
});

/* ---- Islands ---- */
const picker = $('#picker'), tabs = $$('[role=tab]', picker), finds = $('#finds');
const pressed = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));

function openIsle(tab) {
  const id = tab.dataset.isle, isle = ISLES[id];
  for (const t of tabs) { t.setAttribute('aria-selected', t === tab); t.tabIndex = t === tab ? 0 : -1; }
  document.documentElement.style.setProperty('--isle', isle.fill);
  for (const s of [$('#side-l'), $('#side-r')]) s.style.backgroundImage = `url(img/map-${id}.webp)`;
  $('#isle-name').textContent = isle.name;
  $('#isle-sub').textContent = isle.sub;
  $('#find-says').textContent = isle.finds[0][1];
  $$('button', finds).forEach((b, i) => {
    b.setAttribute('aria-pressed', i === 0);
    $('img', b).src = `img/find-${id}-${i}.webp`;
    b.lastChild.textContent = isle.finds[i][0];
  });
}
tabs.forEach(t => { t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1; t.addEventListener('click', () => openIsle(t)); });
picker.addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
  next.focus(); openIsle(next);
});
finds.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const all = $$('button', finds), isle = ISLES[$('[aria-selected=true]', picker).dataset.isle];
  pressed(all, b);
  $('#find-says').textContent = isle.finds[all.indexOf(b)][1];
});

/* ---- Den ---- */
const room = $('#room'), koko = $('#koko-art');
const fur = name => name === 'classic' ? 'img/fox-idle' : `img/fox-${name}`;
let wall = 'honey', night = false;
const paint = () => { $('#wall-art').src = `img/wall-${wall}-${night ? 'night' : 'day'}.webp`; room.classList.toggle('night', night); };

if (!still) new IntersectionObserver((seen, o) => {
  if (!seen[0].isIntersecting) return;
  o.disconnect();
  if (koko.src.includes('-still')) koko.src = koko.dataset.live;
}, { rootMargin: '200px' }).observe(room);

$('#furs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  pressed($$('#furs button'), b);
  koko.src = `${fur(b.dataset.fur)}${still ? '-still' : ''}.webp`;
});
$('#outfits').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const on = b.getAttribute('aria-pressed') !== 'true', img = $(`#wear-${b.dataset.slot}`);
  pressed($$(`#outfits [data-slot=${b.dataset.slot}]`), on ? b : null);
  img.hidden = !on;
  if (on) img.src = `img/wear-${b.dataset.wear}.webp`;
});
$('#walls').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'lights') { night = !night; b.setAttribute('aria-pressed', night); }
  else { wall = b.dataset.wall; pressed($$('#walls [data-wall]'), b); document.documentElement.style.setProperty('--wall', b.dataset.bg); }
  paint();
});
