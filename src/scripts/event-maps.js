import { rollUpLetter } from './experience.js';

const mapDialog = document.querySelector('#event-maps');
const mapTrigger = document.querySelector('.event-map-trigger');
const bazarTrigger = document.querySelector('.bazar-map-trigger');
const bazarSchedule = document.querySelector('#jadwal-bazar');
const bazarScheduleLink = document.querySelector('.prom-guide__schedule-link[href="#jadwal-bazar"]');

bazarScheduleLink?.addEventListener('click', () => {
  bazarSchedule.open = true;
});
function revealLinkedSchedule() {
  if (location.hash === '#jadwal-bazar' && bazarSchedule) bazarSchedule.open = true;
}
window.addEventListener('hashchange', revealLinkedSchedule);
revealLinkedSchedule();

const mapContent = mapDialog.querySelector('.letter-content');
const tabList = mapDialog.querySelector('[role="tablist"]');
const tabs = [...tabList.querySelectorAll('[role="tab"]')];
for (const activityGroup of mapContent.querySelectorAll('.event-map-activities')) {
  const activityButtons = [...activityGroup.querySelectorAll('button')];

  function selectActivity(activeButton) {
    for (const button of activityButtons) {
      const selected = button === activeButton;
      button.setAttribute('aria-pressed', String(selected));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    }
  }

  for (const button of activityButtons) {
    button.addEventListener('click', () => selectActivity(button));
  }
  selectActivity(activityButtons.find((button) => button.getAttribute('aria-pressed') === 'true') ?? activityButtons[0]);
  activityGroup.hidden = false;
}

const eventDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
});

function selectDay(activeTab) {
  for (const tab of tabs) {
    const selected = tab === activeTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }
  mapContent.scrollTop = 0;
}

let closing = false;
async function closeMapLetter() {
  if (closing || !mapDialog.open) return;
  closing = true;
  try {
    await rollUpLetter(mapDialog);
  } finally {
    closing = false;
  }
}

let letterOpener = mapTrigger;
function openMap(trigger, tab) {
  letterOpener = trigger;
  mapDialog.showModal();
  selectDay(tab);
  document.body.classList.add('busana-open');
}
mapTrigger.addEventListener('click', () => {
  const today = eventDate.format();
  openMap(mapTrigger, tabs.find((tab) => tab.dataset.date === today) ?? tabs[0]);
});
bazarTrigger.addEventListener('click', () => openMap(bazarTrigger, document.getElementById('event-map-tab-bazar')));
mapDialog.querySelector('.letter-dialog-close').addEventListener('click', closeMapLetter);
mapDialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeMapLetter();
});
mapDialog.addEventListener('click', (event) => {
  if (event.target === mapDialog || event.target.classList.contains('letter-dialog-stage')) closeMapLetter();
});
mapDialog.addEventListener('close', () => {
  document.body.classList.remove('busana-open');
  letterOpener.focus({ preventScroll: true });
});
for (const tab of tabs) {
  tab.addEventListener('click', () => selectDay(tab));
}
tabList.addEventListener('keydown', (event) => {
  const index = tabs.indexOf(event.target);
  const target = {
    ArrowLeft: (index + tabs.length - 1) % tabs.length,
    ArrowRight: (index + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];
  if (target === undefined || index < 0) return;
  event.preventDefault();
  selectDay(tabs[target]);
  tabs[target].focus();
});

const viewer = document.querySelector('#event-map-viewer');
const viewerTitle = viewer.querySelector('h2');
const viewport = viewer.querySelector('.event-map-viewport');
const viewerImage = viewport.querySelector('img');
const zoomIn = viewer.querySelector('[data-map-zoom="in"]');
const zoomOut = viewer.querySelector('[data-map-zoom="out"]');
const zoomReset = viewer.querySelector('[data-map-zoom="reset"]');
const maxScale = 8;
let scale = 1;
let aspectRatio = 1.5;
let opener;
let drag;
let pinch;

function setZoom(requestedScale, x = viewport.clientWidth / 2, y = viewport.clientHeight / 2) {
  const left = viewerImage.offsetLeft - viewport.offsetLeft;
  const top = viewerImage.offsetTop - viewport.offsetTop;
  const anchorX = (viewport.scrollLeft + x - left) / (viewerImage.offsetWidth || 1);
  const anchorY = (viewport.scrollTop + y - top) / (viewerImage.offsetHeight || 1);
  scale = Math.max(1, Math.min(maxScale, requestedScale));
  viewerImage.style.width = `${Math.min(viewport.clientWidth, viewport.clientHeight * aspectRatio) * scale}px`;
  const nextLeft = viewerImage.offsetLeft - viewport.offsetLeft;
  const nextTop = viewerImage.offsetTop - viewport.offsetTop;
  viewport.scrollLeft = nextLeft + anchorX * viewerImage.offsetWidth - x;
  viewport.scrollTop = nextTop + anchorY * viewerImage.offsetHeight - y;
  viewport.classList.toggle('is-zoomed', scale > 1);
  zoomIn.disabled = scale >= maxScale;
  zoomOut.disabled = scale <= 1;
}

for (const button of document.querySelectorAll('[data-enlarge-map]')) {
  button.addEventListener('click', () => {
    const entry = button.closest('.event-map-entry');
    const image = entry.querySelector('img');
    opener = button;
    viewerTitle.textContent = (entry.querySelector('h3') || entry.closest('dialog').querySelector('h2')).textContent;
    viewerImage.alt = image.alt;
    viewerImage.src = image.src;
    viewerImage.width = Number(image.getAttribute('width'));
    viewerImage.height = Number(image.getAttribute('height'));
    aspectRatio = viewerImage.width / viewerImage.height;
    viewer.showModal();
    setZoom(1);
  });
}
viewer.addEventListener('close', () => {
  pinch = null;
  opener?.focus({ preventScroll: true });
});
zoomIn.addEventListener('click', () => setZoom(scale * 1.5));
zoomOut.addEventListener('click', () => setZoom(scale / 1.5));
zoomReset.addEventListener('click', () => setZoom(1));
new ResizeObserver(() => {
  if (viewer.open) setZoom(scale);
}).observe(viewport);

viewport.addEventListener('keydown', (event) => {
  const requested = { '+': scale * 1.5, '=': scale * 1.5, '-': scale / 1.5, '0': 1 }[event.key];
  if (requested === undefined) return;
  event.preventDefault();
  setZoom(requested);
});

viewport.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch' || event.button !== 0 || scale === 1) return;
  drag = { x: event.clientX + viewport.scrollLeft, y: event.clientY + viewport.scrollTop };
  viewport.setPointerCapture(event.pointerId);
  viewport.classList.add('is-dragging');
});
viewport.addEventListener('pointermove', (event) => {
  if (!drag || !viewport.hasPointerCapture(event.pointerId)) return;
  viewport.scrollLeft = drag.x - event.clientX;
  viewport.scrollTop = drag.y - event.clientY;
});
viewport.addEventListener('lostpointercapture', () => {
  drag = null;
  viewport.classList.remove('is-dragging');
});

const distance = (first, second) => Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
viewport.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 2) return;
  event.preventDefault();
  pinch = { scale, distance: Math.max(distance(...event.touches), 1) };
}, { passive: false });
viewport.addEventListener('touchmove', (event) => {
  if (!pinch || event.touches.length !== 2) return;
  if (event.cancelable) event.preventDefault();
  const [first, second] = event.touches;
  const bounds = viewport.getBoundingClientRect();
  const x = (first.clientX + second.clientX) / 2 - bounds.left;
  const y = (first.clientY + second.clientY) / 2 - bounds.top;
  setZoom(pinch.scale * distance(first, second) / pinch.distance, x, y);
}, { passive: false });
for (const eventName of ['touchend', 'touchcancel']) {
  viewport.addEventListener(eventName, () => { pinch = null; });
}
