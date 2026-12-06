// ══════════════════════════════════════
//  Constants
// ══════════════════════════════════════
const DEFAULT_SKIN     = 'assets/skins/skin_05.PNG';
const DEFAULT_SKIN_IDX = 4;
const DEFAULT_EYES     = 'assets/eyes_01.png';
const DEFAULT_HAIR     = 'assets/hair_colors/hair_01.PNG';
const DEFAULT_HAIR_IDX = 0;
const DEFAULT_BG_COLOR = '#fce7f3';

// ══════════════════════════════════════
//  State
// ══════════════════════════════════════
const state = {
  skin:          DEFAULT_SKIN,
  hair:          DEFAULT_HAIR,
   hairback:      null,
  hairStyle:     1,
  hairColorIdx:  DEFAULT_HAIR_IDX, 
  eyes:          DEFAULT_EYES,
  blush:         null,
  dress:         null,
  top:           null,
  pants:         null,
  skirt:         null,
  shoes:         null,
  earrings:      null,
  streak:        null,
  hairaccessory: null,
  wings:         null,
  helditem:      null,
  bg:            null,
};

// Remembers the last chosen background color so the "None" scene
// button has something to revert to.
let lastBgColor = DEFAULT_BG_COLOR;

// ══════════════════════════════════════
//  All items — used by randomizers
// ══════════════════════════════════════
const allItems = {
  skin:          Array.from({length:19}, (_,i) => `assets/skins/skin_${String(i+1).padStart(2,'0')}.PNG`),
  hair:          Array.from({length:5},  (_,i) => `assets/hair_colors/hair_${String(i+1).padStart(2,'0')}.PNG`),
  dress:         Array.from({length:9},  (_,i) => `assets/fullbody_outfits/dress_${String(i+1).padStart(2,'0')}.PNG`),
  top:           Array.from({length:9},  (_,i) => `assets/tops/shirt_${String(i+1).padStart(2,'0')}.PNG`),
  pants:         Array.from({length:5},  (_,i) => `assets/bottoms/pants_${String(i+1).padStart(2,'0')}.PNG`),
  shorts:        ['assets/bottoms/shorts_01.PNG','assets/bottoms/shorts_02.PNG'],
  skirts:        ['assets/bottoms/skirt_01.PNG','assets/bottoms/skirt_02.PNG',
                   'assets/bottoms/skirt_03.PNG','assets/bottoms/skirt_04.PNG','assets/bottoms/skirt_05.PNG'],
  skirt:         ['assets/bottoms/shorts_01.PNG','assets/bottoms/shorts_02.PNG',
                  'assets/bottoms/skirt_01.PNG','assets/bottoms/skirt_02.PNG',
                  'assets/bottoms/skirt_03.PNG','assets/bottoms/skirt_04.PNG','assets/bottoms/skirt_05.PNG'],
  shoes:         Array.from({length:9},  (_,i) => `assets/shoes/shoes_${String(i+1).padStart(2,'0')}.PNG`),
earrings:      Array.from({length:14}, (_,i) => `assets/earrings/earrings_${String(i+1).padStart(2,'0')}.${i+1 === 9 ? 'png' : 'PNG'}`),
  streak:        Array.from({length:9},  (_,i) => `assets/hair_streaks/hairstreak_${String(i+1).padStart(2,'0')}.PNG`),
  hairaccessory: Array.from({length:21}, (_,i) => `assets/hair_accessories/hair_accessory_${String(i+1).padStart(2,'0')}.PNG`),
  eyes:          Array.from({length:4},  (_,i) => `assets/eyes_${String(i+1).padStart(2,'0')}.png`),
 blush:         ['assets/blush/blush_01.png','assets/blush/blush_02.png','assets/blush/blush_03.PNG',
                'assets/blush/blush_04.PNG','assets/blush/blush_05.PNG','assets/blush/blush_06.PNG'],
  wings:         Array.from({length:22},  (_,i) => `assets/wings/wings_${String(i+1).padStart(2,'0')}.PNG`),
  hair2accessory: Array.from({length:50}, (_,i) => `assets/hair2_accessories/hair2_accessory_${String(i+1).padStart(2,'0')}.PNG`),
  helditem:      Array.from({length:4},  (_,i) => `assets/held_items/boba_${String(i+1).padStart(2,'0')}.PNG`),
  bgColors:      ['#fce7f3','#f884bf','#84f8bd','#8485f8','#f8f784'],
  bgImages:      Array.from({length:33}, (_,i) => `assets/backgrounds/background_${String(i+1).padStart(2,'0')}.JPG`),
};

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randIndex(len) { return Math.floor(Math.random() * len); }

// ── Layer helpers ──
function getLayer(name) { return document.getElementById('layer-' + name); }
// ── Idle animation sync ──
// CSS animations restart from 0% whenever a hidden layer becomes
// visible again, which is what was causing clothes/hair/accessories
// to bob out of sync with the body. Fix: whenever a layer is shown,
// give it a negative animation-delay equal to how far into the
// shared cycle we already are, so it joins mid-loop instead of
// restarting from scratch.
const pageLoadTime = performance.now();
const BOB_DURATION_MS = 3200;
const BLINK_DURATION_MS = 4500;

function syncLayerAnimation(el) {
  el.style.animationDelay = '';
  el.getAnimations().forEach(a => { a.startTime = 0; });
}
function showLayer(name, src) {
  const el = getLayer(name);
  el.src = src;
  el.classList.remove('hidden');
  el.style.opacity = '1';
  syncLayerAnimation(el);
}

function hideLayer(name) {
  const el = getLayer(name);
  el.src = '';
  el.classList.add('hidden');
  el.style.opacity = '1';
}

// ── Underwear ──
function refreshUnderwear() {
  const topCovered = state.dress || state.top;
  const botCovered = state.dress || state.pants || state.skirt;
  getLayer('underwear-top').classList.toggle('hidden', !!topCovered);
  getLayer('underwear-bot').classList.toggle('hidden', !!botCovered);
    syncLayerAnimation(getLayer('underwear-top'));
  syncLayerAnimation(getLayer('underwear-bot'));
}

// ══════════════════════════════════════
//  Selected highlight helpers
// ══════════════════════════════════════
function setSelected(card, group) {
  clearSelected(group);
  if (!card) return;
  card.classList.add('selected');
  card._group = group;
}

function clearSelected(group) {
  document.querySelectorAll('.item-card.selected').forEach(el => {
    if (el._group === group) el.classList.remove('selected');
  });
}

// ══════════════════════════════════════
//  Apply defaults
// ══════════════════════════════════════
function applyDefaultSkin() {
  state.skin = DEFAULT_SKIN;
  showLayer('skin', DEFAULT_SKIN);
  const cards = document.querySelectorAll('.skin-card');
  cards.forEach(c => c.classList.remove('selected'));
  if (cards[DEFAULT_SKIN_IDX]) cards[DEFAULT_SKIN_IDX].classList.add('selected');
}

function applyDefaultHair() {
  state.hairColorIdx = DEFAULT_HAIR_IDX;
  setHairStyle(1);
}

// ══════════════════════════════════════
//  Skin — always on, no None
// ══════════════════════════════════════
function selectSkin(src, card) {
  state.skin = src;
  showLayer('skin', src);
  document.querySelectorAll('.skin-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
}

function randomizeSkin() {
  const idx = randIndex(allItems.skin.length);
  selectSkin(allItems.skin[idx], document.querySelectorAll('.skin-card')[idx]);
}

// ══════════════════════════════════════
//  Hair color — always on, no None
// ══════════════════════════════════════
function selectHair(src, card) {
  const i = Array.from(document.querySelectorAll('.hair-card')).indexOf(card);
  if (i < 0) return;
  state.hairColorIdx = i;
  applyHairLook();
}

function randomizeHairColor() {
  const idx = randIndex(allItems.hair.length);
  selectHair(allItems.hair[idx], document.querySelectorAll('.hair-card')[idx]);
}
// ══════════════════════════════════════
//  Hair style (1 or 2) — hair 2 = front + back pieces together
// ══════════════════════════════════════
// Draws the current style + color. Style 2: the front piece goes in the
// normal hair layer, the back piece goes in a layer behind the body.
function applyHairLook() {
  const i = state.hairColorIdx;
  const n = String(i + 1).padStart(2, '0');

  if (state.hairStyle === 2) {
    state.hair     = `assets/hair2/front/hair2_front_${n}.PNG`;
    state.hairback = `assets/hair2/back/hair2_back_${n}.PNG`;
    showLayer('hair', state.hair);
    showLayer('hairback', state.hairback);
  } else {
    state.hair     = allItems.hair[i];
    state.hairback = null;
    showLayer('hair', state.hair);
    hideLayer('hairback');
  }

  // Highlight the chosen color heart and the chosen style tile.
  const cards = document.querySelectorAll('.hair-card');
  cards.forEach(c => c.classList.remove('selected'));
  if (cards[i]) cards[i].classList.add('selected');
  document.getElementById('hairstyle-1').classList.toggle('active', state.hairStyle === 1);
  document.getElementById('hairstyle-2').classList.toggle('active', state.hairStyle === 2);
}

function setHairStyle(style) {
  if (state.hairStyle !== style) {
    state.hairStyle = style;

    // Accessories and streaks are drawn for one specific style,
    // so clear them whenever the style changes.
    clearLayerSlot('hairaccessory');
    clearLayerSlot('streak');

    // Show the matching accessory set; hide streaks on style 2.
    document.getElementById('hairaccessory-grid').classList.toggle('hidden', style === 2);
    document.getElementById('hair2accessory-grid').classList.toggle('hidden', style === 1);
    document.getElementById('streak-label-row').classList.toggle('hidden', style === 2);
    document.getElementById('streak-grid').classList.toggle('hidden', style === 2);
  }
  applyHairLook();
}

// Used by Randomize Outfit: picks hair style 1 or 2, then a random color.
function randomizeHairAny() {
  setHairStyle(Math.random() > 0.5 ? 2 : 1);
  randomizeHairColor();
}

// Builds the 50 hair 2 accessory tiles so you don't need 50 lines of HTML.
function buildHair2Accessories() {
  const grid = document.getElementById('hair2accessory-grid');
  allItems.hair2accessory.forEach((src, i) => {
    const n = String(i + 1).padStart(2, '0');
    const card = document.createElement('div');
    card.className = 'item-card';
    card.onclick = () => selectLayer('hairaccessory', src, card);
    card.innerHTML = `<img src="assets/thumbs/hair2_accessory_${n}_thumb.PNG" alt="Hair 2 Acc ${n}" />`;
    grid.appendChild(card);
  });
}
window.addEventListener('DOMContentLoaded', buildHair2Accessories);


// ══════════════════════════════════════
//  Eyes — always on, no None
// ══════════════════════════════════════
function selectEyes(src, card) {
  state.eyes = src;
  showLayer('eyes', src);
  clearSelected('eyes');
  setSelected(card, 'eyes');
}

// ══════════════════════════════════════
//  Dress
// ══════════════════════════════════════
function setDress(src, card) {
  state.dress = src;
  state.top   = null; hideLayer('top');   clearSelected('top');
  state.pants = null; hideLayer('pants'); clearSelected('pants');
  state.skirt = null; hideLayer('skirt'); clearSelected('skirt');
  showLayer('dress', src);
  setSelected(card, 'dress');
  refreshUnderwear();
}
function clearDress() {
  state.dress = null; hideLayer('dress'); clearSelected('dress');
  refreshUnderwear();
}
function selectDress(src, card) {
  if (state.dress === src) clearDress();
  else setDress(src, card);
}
function randomizeDress() { randomizeSection('dress'); }

// ══════════════════════════════════════
//  Top
// ══════════════════════════════════════
function setTop(src, card) {
  state.top   = src;
  state.dress = null; hideLayer('dress'); clearSelected('dress');
  showLayer('top', src);
  setSelected(card, 'top');
  refreshUnderwear();
}
function clearTop() {
  state.top = null; hideLayer('top'); clearSelected('top');
  refreshUnderwear();
}
function selectTop(src, card) {
  if (state.top === src) clearTop();
  else setTop(src, card);
}
function randomizeTop() { randomizeSection('top'); }

// ══════════════════════════════════════
//  Pants
// ══════════════════════════════════════
function setPants(src, card) {
  state.pants = src;
  state.dress = null; hideLayer('dress'); clearSelected('dress');
  state.skirt = null; hideLayer('skirt'); clearSelected('skirt');
  showLayer('pants', src);
  setSelected(card, 'pants');
  refreshUnderwear();
}
function clearPants() {
  state.pants = null; hideLayer('pants'); clearSelected('pants');
  refreshUnderwear();
}
function selectPants(src, card) {
  if (state.pants === src) clearPants();
  else setPants(src, card);
}

// ══════════════════════════════════════
//  Skirt / Shorts
// ══════════════════════════════════════
function setSkirt(src, card) {
  state.skirt = src;
  state.dress = null; hideLayer('dress'); clearSelected('dress');
  state.pants = null; hideLayer('pants'); clearSelected('pants');
  showLayer('skirt', src);
  setSelected(card, 'skirt');
  refreshUnderwear();
}
function clearSkirt() {
  state.skirt = null; hideLayer('skirt'); clearSelected('skirt');
  refreshUnderwear();
}
function selectSkirt(src, card) {
  if (state.skirt === src) clearSkirt();
  else setSkirt(src, card);
}

// ══════════════════════════════════════
//  Bottoms — one None button (next to the Pants dice) clears
//  Pants + Shorts + Skirts together, and restores underwear.
// ══════════════════════════════════════
function clearBottoms() {
  clearPants();
  clearSkirt();
}
function randomizeBottoms() {
  const r = Math.random();
  if (r < 0.4) randomizeSection('pants');
  else if (r < 0.7) randomizeSection('shorts');
  else randomizeSection('skirts');
}

// ══════════════════════════════════════
//  Generic optional layer (blush, shoes, streak, hairaccessory, earrings)
// ══════════════════════════════════════
function setLayerSlot(slot, src, card) {
  state[slot] = src;
  showLayer(slot, src);
  setSelected(card, slot);
}
function clearLayerSlot(slot) {
  state[slot] = null;
  hideLayer(slot);
  clearSelected(slot);
}
function selectLayer(slot, src, card) {
  if (state[slot] === src) clearLayerSlot(slot);
  else setLayerSlot(slot, src, card);
}

// Alias kept for the None buttons — just clears that slot.
function clearLayer(slot) {
  clearLayerSlot(slot);
}

// ══════════════════════════════════════
//  Section randomize config
//  Maps a section name to where its cards live and how to apply one.
// ══════════════════════════════════════
const sectionConfig = {
  eyes:          { gridId: 'eyes-grid',          items: () => allItems.eyes,          setFn: selectEyes },
  dress:         { gridId: 'dress-grid',         items: () => allItems.dress,         setFn: setDress },
  top:           { gridId: 'top-grid',           items: () => allItems.top,           setFn: setTop },
  pants:         { gridId: 'pants-grid',         items: () => allItems.pants,         setFn: setPants },
  shorts:        { gridId: 'shorts-grid',        items: () => allItems.shorts,        setFn: setSkirt },
  skirts:        { gridId: 'skirts-grid',        items: () => allItems.skirts,        setFn: setSkirt },
  shoes:         { gridId: 'shoes-grid',         items: () => allItems.shoes,         setFn: (src,card)=>setLayerSlot('shoes',src,card) },
  blush:         { gridId: 'blush-grid',         items: () => allItems.blush,         setFn: (src,card)=>setLayerSlot('blush',src,card) },
  streak:        { gridId: 'streak-grid',        items: () => allItems.streak,        setFn: (src,card)=>setLayerSlot('streak',src,card) },
  hairaccessory: { gridId: 'hairaccessory-grid', items: () => allItems.hairaccessory, setFn: (src,card)=>setLayerSlot('hairaccessory',src,card) },
  earrings:      { gridId: 'earrings-grid',      items: () => allItems.earrings,      setFn: (src,card)=>setLayerSlot('earrings',src,card) },
  wings:         { gridId: 'wings-grid',         items: () => allItems.wings,         setFn: (src,card)=>setLayerSlot('wings',src,card) },
 helditem:      { gridId: 'helditem-grid',      items: () => allItems.helditem,      setFn: (src,card)=>setLayerSlot('helditem',src,card) },
 hair2accessory: { gridId: 'hair2accessory-grid', items: () => allItems.hair2accessory, setFn: (src,card)=>setLayerSlot('hairaccessory',src,card) },
};

// Randomizes one section by name, using the real cards in its grid.
function randomizeSection(slot) {
  const cfg = sectionConfig[slot];
  if (!cfg) return;
  const items = cfg.items();
  if (!items || !items.length) return;
  const idx = randIndex(items.length);
  const grid = document.getElementById(cfg.gridId);
  const card = grid ? grid.querySelectorAll('.item-card')[idx] : null;
  cfg.setFn(items[idx], card);
}

function randomizeBlush()         { randomizeSection('blush'); }
function clearBlush()             { clearLayerSlot('blush'); }

function randomizeShoes()         { randomizeSection('shoes'); }
function clearShoes()             { clearLayerSlot('shoes'); }

function randomizeEarrings()      { randomizeSection('earrings'); }
function clearEarrings()          { clearLayerSlot('earrings'); }

function randomizeStreak()        { randomizeSection('streak'); }
function clearStreak()            { clearLayerSlot('streak'); }

function randomizeHairAccessory() { randomizeSection(state.hairStyle === 2 ? 'hair2accessory' : 'hairaccessory'); }
function clearHairAccessory()     { clearLayerSlot('hairaccessory'); }

function randomizeWings()         { randomizeSection('wings'); }
function clearWings()             { clearLayerSlot('wings'); }

// ══════════════════════════════════════
//  Background
// ══════════════════════════════════════
function selectBg(type, value, card) {
  const stage = document.getElementById('character-stage');
  document.querySelectorAll('.bg-card, #bg-scenes .item-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  if (type === 'color') {
    lastBgColor = value;
    stage.style.background = value;
    hideLayer('bg');
    state.bg = null;
  } else {
    stage.style.background = 'none';
    showLayer('bg', value);
    state.bg = value;
  }
}

function randomizeBg() {
  const stage = document.getElementById('character-stage');
  const idx = randIndex(allItems.bgImages.length);
  const src = allItems.bgImages[idx];
  stage.style.background = 'none';
  showLayer('bg', src);
  state.bg = src;
  document.querySelectorAll('.bg-card, #bg-scenes .item-card').forEach(c => c.classList.remove('selected'));
  const card = document.querySelectorAll('#bg-scenes .item-card')[idx];
  if (card) card.classList.add('selected');
}

// "None" for Scenes — drops the scene image and reverts to
// whichever plain color was last chosen (or the default pink).
function clearBg() {
  hideLayer('bg');
  state.bg = null;
  document.querySelectorAll('#bg-scenes .item-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('character-stage').style.background = lastBgColor;
}

// Randomize just the plain background color (not a scene image).
function randomizeBgColor() {
  const idx = randIndex(allItems.bgColors.length);
  const card = document.querySelectorAll('#bg-grid .bg-card')[idx];
  selectBg('color', allItems.bgColors[idx], card);
}

// "None" for Background Color — reverts to the default pale pink.
function resetBgColor() {
  const card = document.querySelectorAll('#bg-grid .bg-card')[0];
  selectBg('color', DEFAULT_BG_COLOR, card);
}

// ══════════════════════════════════════
//  Category tabs
// ══════════════════════════════════════
function showCategory(name, tabEl) {
  document.querySelectorAll('.category-panel').forEach(el => el.classList.add('hidden'));
  document.getElementById('category-' + name).classList.remove('hidden');
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tabEl.classList.add('active');
}

// ══════════════════════════════════════
//  Reset
// ══════════════════════════════════════
function resetAll() {
    ['dress','top','pants','skirt','shoes','earrings','streak','hairaccessory','blush','wings','helditem','bg'].forEach(k => {
    state[k] = null; hideLayer(k);
  });
  applyDefaultSkin();
  applyDefaultHair();
  state.eyes = DEFAULT_EYES;
  showLayer('eyes', DEFAULT_EYES);
  getLayer('underwear-top').classList.remove('hidden');
  getLayer('underwear-bot').classList.remove('hidden');
    syncLayerAnimation(getLayer('underwear-top'));
  syncLayerAnimation(getLayer('underwear-bot'));

  lastBgColor = DEFAULT_BG_COLOR;
  document.getElementById('character-stage').style.background = DEFAULT_BG_COLOR;

  document.querySelectorAll('.item-card.selected').forEach(el => el.classList.remove('selected'));
  document.querySelectorAll('.bg-card').forEach((c,i) => c.classList.toggle('selected', i === 0));

  const eyesCard = document.getElementById('eyes-default-card');
  if (eyesCard) { eyesCard.classList.add('selected'); eyesCard._group = 'eyes'; }
}

// ══════════════════════════════════════
//  Randomize all outfit (global button)
// ══════════════════════════════════════
function randomizeAll() {
  ['dress','top','pants','skirt','shoes','earrings','streak','hairaccessory','blush','helditem','wings'].forEach(k => {
    state[k] = null; hideLayer(k);
  });
  document.querySelectorAll('.item-card.selected').forEach(el => el.classList.remove('selected'));

  randomizeSkin();
 randomizeHairAny();
  randomizeSection('eyes');

  if (Math.random() > 0.5) {
    randomizeDress();
  } else {
    randomizeTop();
    randomizeBottoms();
  }

  randomizeShoes();
  randomizeEarrings();
    if (state.hairStyle === 1 && Math.random() > 0.4) randomizeStreak();
  if (Math.random() > 0.3) randomizeHairAccessory();
  if (Math.random() > 0.5) randomizeBlush();
  if (Math.random() > 0.6) randomizeWings();
  if (Math.random() > 0.7) randomizeSection('helditem');

  refreshUnderwear();
}

// ══════════════════════════════════════
//  Snapshot
// ══════════════════════════════════════
function saveSnapshot() {
  const stage = document.getElementById('character-stage');
  html2canvas(stage, {
    useCORS: true,
    allowTaint: true,
    backgroundColor: null,
    scale: 2,
  }).then(canvas => {
    const link = document.createElement('a');
    link.download = 'my-outfit.jpg';
    link.href = canvas.toDataURL('image/jpeg', 0.95);
    link.click();
  });
}

// ══════════════════════════════════════
//  Init
// ══════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
  applyDefaultSkin();
  applyDefaultHair();
  showLayer('eyes', DEFAULT_EYES);
    document.querySelectorAll('#character-stage img.layer').forEach(syncLayerAnimation);
});
// ══════════════════════════════════════
//  Assisted Auto-Scroll & Collapse Feature
// ══════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
  applyDefaultSkin();
  applyDefaultHair();
  showLayer('eyes', DEFAULT_EYES);
  
  setupAutoScroll('tabs');
  setupAutoScroll('panel');
});

function setupAutoScroll(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let scrollInterval = null;

  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const threshold = 40; // Zone height in pixels from top/bottom

    clearInterval(scrollInterval);

    if (y < threshold) {
      // Scroll Up
      scrollInterval = setInterval(() => {
        container.scrollTop -= 6;
      }, 16);
    } else if (y > rect.height - threshold) {
      // Scroll Down
      scrollInterval = setInterval(() => {
        container.scrollTop += 6;
      }, 16);
    }
  });

  container.addEventListener('mouseleave', () => {
    clearInterval(scrollInterval);
  });
}

function togglePanelCollapse() {
  const app = document.getElementById('app');
  app.classList.toggle('collapsed-panel');
  const isCollapsed = app.classList.contains('collapsed-panel');
  const isMobileLayout = window.matchMedia('(max-width: 700px)').matches;

  const iconEl = document.querySelector('#collapse-toggle-btn .toggle-icon');
  if (iconEl) {
    // Desktop collapses sideways (left/right arrow); mobile collapses
    // by height instead (up/down arrow), since the tabs strip stays
    // put and only the item panel tucks away beneath it.
    if (isMobileLayout) {
      iconEl.textContent = isCollapsed ? '▲' : '▼';
    } else {
      iconEl.textContent = isCollapsed ? '▶' : '◀';
    }
  }

  const toggleBtn = document.getElementById('collapse-toggle-btn');
  if (toggleBtn) {
    toggleBtn.setAttribute('data-tip', isCollapsed ? 'Open Closet' : 'Close Closet');
  }
}

// ══════════════════════════════════════
//  Social Share Modal & Frame Overlay Export
// ══════════════════════════════════════
let lastDataURL = '';

function openShareModal() {
  const modal = document.getElementById('share-modal');
  modal.classList.remove('hidden');
  const nativeBtn = document.getElementById('native-share-btn');
  if (nativeBtn) nativeBtn.style.display = navigator.share ? '' : 'none';
  generateFramedImage();
}

function closeShareModal() {
  document.getElementById('share-modal').classList.add('hidden');
}
let exportRun = 0;

function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload  = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function generateFramedImage() {
  const stage = document.getElementById('character-stage');
  const styleSelect = document.getElementById('polaroid-style-select');
  const frameSrc = styleSelect ? styleSelect.value : 'assets/ui/frames/frame_01.PNG';
    const exportH = 1920;                    // 9:16, for Stories / TikTok / Reels
  const offsetY = (exportH - 1350) / 2;    // centers the polaroid
  const runId = ++exportRun;
  html2canvas(stage, {
    useCORS: true,
    allowTaint: true,
    backgroundColor: null,
    scale: 2,
  }).then(characterCanvas => {
    const exportCanvas = document.getElementById('export-canvas');
    const ctx = exportCanvas.getContext('2d');

    const frameImg = new Image();
    frameImg.crossOrigin = 'anonymous';
    frameImg.src = frameSrc;

    frameImg.onload = async () => {
      exportCanvas.width  = 1080;
     exportCanvas.height = exportH;

      ctx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);
            // JPEG can't hold transparency (it turns black), so fill behind the polaroid first.
       // Fill behind the polaroid with the same pattern as the page (400px tiles),
      // falling back to plain pink if the pattern can't load.
      const patternImg = await loadImage('assets/ui/body_pattern.JPG');
      if (runId !== exportRun) return;      // a newer export started; drop this one
      if (patternImg) {
        for (let y = 0; y < exportCanvas.height; y += 400) {
          for (let x = 0; x < exportCanvas.width; x += 400) {
            ctx.drawImage(patternImg, x, y, 400, 400);
          }
        }
      } else {
        ctx.fillStyle = '#d98ab9';
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      }

      // Measured directly from frame_01.PNG's transparent window (all
      // frame styles share this same opening, so these are fixed).
      const cutoutX      = 65;
        const cutoutY       = 133 + offsetY;
      const cutoutWidth  = 950;
      const cutoutHeight = 746;

      // Fit the character into the window without stretching it —
      // scale to cover the opening, then center and crop the overflow.
      const scale = Math.max(
        cutoutWidth  / characterCanvas.width,
        cutoutHeight / characterCanvas.height
      );
      const drawWidth  = characterCanvas.width  * scale;
      const drawHeight = characterCanvas.height * scale;
      const drawX = cutoutX + (cutoutWidth  - drawWidth)  / 2;
      const drawY = cutoutY + (cutoutHeight - drawHeight) / 2;

      ctx.save();
      ctx.beginPath();
      ctx.rect(cutoutX, cutoutY, cutoutWidth, cutoutHeight);
      ctx.clip();
      ctx.drawImage(characterCanvas, drawX, drawY, drawWidth, drawHeight);
      ctx.restore();

      ctx.drawImage(frameImg, 0, offsetY, 1080, 1350);

 lastDataURL = exportCanvas.toDataURL('image/jpeg', 0.95);
    };

    frameImg.onerror = () => {
      console.error('Failed to load frame overlay image from: ' + frameSrc);
    };
  });
}

function downloadFinalImage() {
  if (!lastDataURL) return;
  const link = document.createElement('a');
  link.download = 'mymippie.jpg';
  link.href = lastDataURL;
  link.click();
}

// Opens the device's native share sheet (Instagram, TikTok, Messages,
// etc.) with the finished polaroid as an attached image. Falls back
// to a plain download on browsers/devices that don't support it.
async function shareToSocial() {
  if (!lastDataURL) return;
  try {
    const res = await fetch(lastDataURL);
    const blob = await res.blob();
    const file = new File([blob], 'myMippie.jpg', { type: 'image/jpeg' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: 'My Mippie',
        text: 'Check out my Mippie. Play the Dress up game on Sapphirerose333.com!',
      });
    } else {
      downloadFinalImage();
    }
  } catch (err) {
    // AbortError just means the person closed the share sheet — not a real error.
    if (err && err.name !== 'AbortError') {
      console.error('Share failed:', err);
    }
  }
}

// ══════════════════════════════════════
//  Press-play intro screen
// ══════════════════════════════════════
const INTRO_DEVELOP_MS = 3600;   // photo develops (0.6s delay + 3s in the CSS)
const INTRO_WRITE_MS   = 1600;   // title write-in (CSS on #intro-title)
const INTRO_PAUSE_MS   = 500;    // pause after the title is written
const INTRO_FADE_MS    = 500;    // title fades out (CSS transition on #intro-title)
const INTRO_CREDIT_MS  = 1400;   // signature + credit write-in (CSS, 1.4s)
const INTRO_HOLD_MS    = 1400;   // final pause before the polaroid flies away

let introDone = false;
const introTimers = [];

function onIntroKey(e) {
  if (e.key === 'Enter' || e.key === ' ') startGame();
}

function startIntro() {
  const screen = document.getElementById('intro-screen');
  const title  = document.getElementById('intro-title');
  const signed = document.getElementById('intro-frame-signed');
  const credit = document.getElementById('intro-credit');
  if (!screen || !title || !signed || !credit) return;

  // Click, tap, or Enter/Space anywhere skips ahead.
  screen.addEventListener('click', startGame);
  document.addEventListener('keydown', onIntroKey);

  // Each step waits for the one before it.
  const steps = [
    [INTRO_DEVELOP_MS,                () => title.classList.add('show')],
    [INTRO_WRITE_MS + INTRO_PAUSE_MS, () => title.classList.add('hide')],
    [INTRO_FADE_MS,                   () => { signed.classList.add('show'); credit.classList.add('show'); }],
    [INTRO_CREDIT_MS + INTRO_HOLD_MS, startGame],
  ];
  let t = 0;
  steps.forEach(([wait, action]) => {
    t += wait;
    introTimers.push(setTimeout(action, t));
  });
}
function startGame() {
  if (introDone) return;
  introDone = true;
  introTimers.forEach(clearTimeout);
  document.removeEventListener('keydown', onIntroKey);
  const intro = document.getElementById('intro-screen');
  intro.classList.add('leaving');
  setTimeout(() => intro.remove(), 1000);
}

window.addEventListener('DOMContentLoaded', startIntro);