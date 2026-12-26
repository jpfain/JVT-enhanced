(function(){
'use strict';

const {
  computeJehovahAge,
  computeBceCeDiff,
  formatBceCeResult,
  computeTimelinePosition,
  parseNumericInput
} = window.JVTCalculator;

function setResultActionsVisible(id, visible) {
  const actions = document.getElementById(id);
  if (!actions) return;
  actions.classList.toggle('hidden', !visible);
}

function timelineError(message) {
  const error = document.getElementById('timeline-error');
  const yearInput = document.getElementById('timeline-year');
  if (error) error.textContent = message;
  if (yearInput) {
    yearInput.setAttribute('aria-invalid', 'true');
    yearInput.classList.add('input-error');
    yearInput.focus();
  }
}

function clearTimelineError() {
  const error = document.getElementById('timeline-error');
  const yearInput = document.getElementById('timeline-year');
  if (error) error.textContent = '';
  if (yearInput) {
    yearInput.removeAttribute('aria-invalid');
    yearInput.classList.remove('input-error');
  }
}

function setTimelineMarker(markerId, position) {
  const marker = document.getElementById(markerId);
  if (!marker) return;
  marker.style.left = `${position}%`;
}

function updateTimeline(year, era) {
  const timeline = computeTimelinePosition(year, era);
  if (!timeline) {
    timelineError('Please enter a valid year.');
    return;
  }

  clearTimelineError();
  setTimelineMarker('timeline-selected-marker', timeline.percent);

  const currentYear = new Date().getFullYear();
  const currentTimeline = computeTimelinePosition(currentYear, 'CE');
  if (currentTimeline) {
    setTimelineMarker('timeline-current-marker', currentTimeline.percent);
    const currentSummary = document.getElementById('timeline-current-summary');
    if (currentSummary) {
      currentSummary.textContent = `Now: ${currentYear} CE · Day ${currentTimeline.position.toFixed(2)} of 7`;
    }
  }

  const selectedDate = document.getElementById('timeline-selected-date');
  const positionEl = document.getElementById('timeline-position');
  const humanResult = document.getElementById('timeline-human-result');
  const result = formatBceCeResult(year, era);

  if (selectedDate) selectedDate.textContent = `${year} ${era}`;
  if (positionEl) {
    if (timeline.beforeRange) {
      positionEl.textContent = 'Before the 7-day span · marker at the start';
    } else if (timeline.afterRange) {
      positionEl.textContent = 'After the 7-day span · marker at the end';
    } else {
      positionEl.textContent = `Day ${timeline.position.toFixed(2)} of 7`;
    }
  }
  if (humanResult && result) {
    humanResult.textContent = `${result.mainText} ${result.ratioText}`;
  }

  const selectedMarker = document.getElementById('timeline-selected-marker');
  if (selectedMarker) {
    selectedMarker.setAttribute('aria-label', `Selected date ${year} ${era}`);
  }
  setResultActionsVisible('timeline-result-actions', true);
  clearResultStatus('timeline-result-status');
}

function calculateTimeline() {
  const yearInput = document.getElementById('timeline-year');
  const eraInput = document.querySelector('input[name="timeline-era"]:checked');
  const era = eraInput ? eraInput.value : 'CE';
  const parsed = parseNumericInput(yearInput ? yearInput.value : '', false);

  if (parsed.empty || !parsed.valid) {
    timelineError('Please enter a valid year.');
    return;
  }
  if (parsed.value < 1) {
    timelineError('Please enter a year of 1 or greater.');
    return;
  }

  updateTimeline(parsed.value, era);
}

function resetTimeline() {
  const preset = document.getElementById('timeline-preset');
  const yearInput = document.getElementById('timeline-year');
  const bceInput = document.querySelector('input[name="timeline-era"][value="BCE"]');
  if (preset) preset.value = '4026';
  if (yearInput) yearInput.value = '';
  if (bceInput) bceInput.checked = true;
  clearTimelineError();
  updateTimeline(4026, 'BCE');
}

function clearResultStatus(id) {
  const status = document.getElementById(id);
  if (status) status.textContent = '';
}

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const temporaryInput = document.createElement('textarea');
  temporaryInput.value = text;
  temporaryInput.setAttribute('readonly', '');
  temporaryInput.style.position = 'fixed';
  temporaryInput.style.opacity = '0';
  document.body.appendChild(temporaryInput);
  temporaryInput.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(temporaryInput);
  if (!copied) throw new Error('Clipboard copy failed');
}

async function copyOrShareResult(text, statusId, share = false) {
  const status = document.getElementById(statusId);
  if (!status) return;

  try {
    if (share && navigator.share) {
      await navigator.share({
        title: "Jehovah’s View of Time",
        text
      });
      status.textContent = 'Result shared.';
      return;
    }
    await copyText(text);
    status.textContent = 'Result copied to clipboard.';
  } catch (error) {
    status.textContent = share
      ? 'Sharing unavailable. Please try Copy result.'
      : 'Copy unavailable on this device.';
  }
}

function updateConnectionStatus() {
  const status = document.getElementById('connection-status');
  if (!status) return;
  status.classList.toggle('hidden', navigator.onLine);
}

// Splash
window.addEventListener('load', () => {
  setTimeout(() => {
    const splash = document.getElementById('splash');
    splash.style.opacity = '0';
    setTimeout(() => {
      splash.remove();
      const home = document.getElementById('home-card');
      if (home) home.classList.add('show');
      document.getElementById('footer-watermark').classList.add('show');
    }, 1500);
  }, 2000);
});

// Utility: Success glow animation
function triggerSuccessGlow(elementId) {
  const element = document.getElementById(elementId);
  if (!element) return;
  
  // Add glow animation
  element.classList.add('success-glow');
  
  // Remove glow class after animation
  setTimeout(() => {
    element.classList.remove('success-glow');
  }, 1200);
}

// Utility: Button loading states
function setButtonLoading(buttonId, loading = true) {
  const button = document.getElementById(buttonId);
  if (!button) return;
  
  if (loading) {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.dataset.originalText = button.textContent;
    button.textContent = 'Calculating...';
    button.classList.add('loading');
  } else {
    button.disabled = false;
    button.removeAttribute('aria-busy');
    button.textContent = button.dataset.originalText || button.textContent;
    button.classList.remove('loading');
    delete button.dataset.originalText;
  }
}

// Age Calculator
function convert() {
  const ageInput = document.getElementById('age');
  const err = document.getElementById('age-error');
  const calcBtn = document.getElementById('age-calc-btn');
  const resetBtn = document.getElementById('reset-btn');
  const parsed = parseNumericInput(ageInput.value, true);

  // Set loading state
  setButtonLoading('age-calc-btn', true);

  // More specific validation messages
  if (parsed.empty) {
    setButtonLoading('age-calc-btn', false);
    err.textContent = 'Please enter your age.';
    ageInput.setAttribute('aria-invalid', 'true');
    ageInput.classList.add('input-error');
    ageInput.focus();
    setResultActionsVisible('age-result-actions', false);
    clearResultStatus('age-result-status');
    return;
  }
  if (!parsed.valid) {
    setButtonLoading('age-calc-btn', false);
    err.textContent = 'Please enter digits only (0–9).';
    ageInput.setAttribute('aria-invalid', 'true');
    ageInput.classList.add('input-error');
    ageInput.focus();
    setResultActionsVisible('age-result-actions', false);
    clearResultStatus('age-result-status');
    return;
  }
  if (parsed.value < 0) {
    setButtonLoading('age-calc-btn', false);
    err.textContent = 'Age cannot be negative.';
    ageInput.setAttribute('aria-invalid', 'true');
    ageInput.classList.add('input-error');
    ageInput.focus();
    setResultActionsVisible('age-result-actions', false);
    clearResultStatus('age-result-status');
    return;
  }

  const result = computeJehovahAge(parsed.value);
  if (!result) {
    setButtonLoading('age-calc-btn', false);
    err.textContent = 'Please enter a valid non-negative number.';
    ageInput.setAttribute('aria-invalid', 'true');
    ageInput.classList.add('input-error');
    ageInput.focus();
    setResultActionsVisible('age-result-actions', false);
    clearResultStatus('age-result-status');
    return;
  }
  err.textContent = '';
  ageInput.removeAttribute('aria-invalid');
  ageInput.classList.remove('input-error');
  setResultActionsVisible('age-result-actions', false);
  clearResultStatus('age-result-status');

  const labelEl = document.getElementById('label');
  const r = document.getElementById('result');
  const outputArea = document.getElementById('output-area');

  if (!labelEl || !r) return;
  if (outputArea) outputArea.classList.remove('hidden');

  labelEl.textContent = "Your age in Jehovah's eyes:";
  r.textContent = result.output;
  setResultActionsVisible('age-result-actions', true);
  clearResultStatus('age-result-status');

  // Start from a faded, slightly lowered state
  labelEl.style.opacity = '0';
  labelEl.style.transform = 'translateY(8px)';
  r.style.opacity = '0';
  r.style.transform = 'translateY(8px)';

  // Retrigger a brief "flare" animation on the numeric result
  r.classList.remove('age-result-flare');
  // Force reflow so the animation can restart
  void r.offsetWidth;
  r.classList.add('age-result-flare');

  // Staggered: label first, then numeric result
  // Label appears after 1 second, result 0.5 seconds later
  setTimeout(() => {
    labelEl.style.opacity = '1';
    labelEl.style.transform = 'translateY(0)';
  }, 1000);
  setTimeout(() => {
    r.style.opacity = '1';
    r.style.transform = 'translateY(0)';
    // Trigger success glow when result appears
    triggerSuccessGlow('result');
  }, 1500);
  
  // Clear loading state and offer a clear calculate-again action
  setButtonLoading('age-calc-btn', false);
  if (resetBtn) resetBtn.textContent = 'Calculate another';
}
function resetForm() {
  const ageInput = document.getElementById('age');
  const labelEl = document.getElementById('label');
  const resultEl = document.getElementById('result');
  const resetBtn = document.getElementById('reset-btn');
  const outputArea = document.getElementById('output-area');
  const errorEl = document.getElementById('age-error');
  if (ageInput) ageInput.value = '';
  if (errorEl) errorEl.textContent = '';
  if (labelEl) labelEl.textContent = '';
  if (resultEl) resultEl.textContent = '';
  setResultActionsVisible('age-result-actions', false);
  clearResultStatus('age-result-status');
  if (outputArea) outputArea.classList.add('hidden');
  if (resetBtn) resetBtn.textContent = 'Reset';
  if (ageInput) {
    ageInput.classList.remove('input-error');
    ageInput.removeAttribute('aria-invalid');
    ageInput.focus();
  }
}

// Generic card switching
function switchCards(fromId, toId) {
  const from = document.getElementById(fromId);
  const to = document.getElementById(toId);
  if (!from || !to || from === to) return;
  // Reset calculators when leaving their cards so they reopen in a fresh state
  if (fromId === 'age-card') {
    resetForm();
  }
  if (fromId === 'bce-card') {
    resetFormBCE();
  }
  if (fromId === 'timeline-card') {
    resetTimeline();
  }
  from.classList.remove('active');
  to.classList.add('active');
  from.style.opacity = '0';
  setTimeout(() => {
    from.classList.add('hidden');
    to.classList.remove('hidden');
    setTimeout(() => {
      to.style.opacity = '1';
      // Move focus appropriately when switching cards
      if (toId === 'age-card') {
        const ageInput = document.getElementById('age');
        if (ageInput && typeof ageInput.focus === 'function') {
          ageInput.focus();
        }
      } else if (toId === 'bce-card') {
        const yearInput = document.getElementById('yearInput');
        if (yearInput && typeof yearInput.focus === 'function') {
          yearInput.focus();
        }
      } else {
        // Default: focus the new card's heading for accessibility
        const heading = to.querySelector('h2[tabindex="-1"]');
        if (heading && typeof heading.focus === 'function') heading.focus();
      }
    }, 50);
  }, 400);
}

// Card switching
function openBCE() {
  switchCards('age-card', 'bce-card');
}
function openAge() {
  switchCards('bce-card', 'age-card');
}

// BCE/CE Calculator
function calculateYears() {
  const yearInput = document.getElementById('yearInput');
  const eraInput = document.querySelector('input[name="era"]:checked');
  const era = eraInput ? eraInput.value : 'CE';
  const parsed = parseNumericInput(yearInput.value, false);
  const resultEl = document.getElementById('resultBCE'), ratioEl = document.getElementById('ratio');
  const newDateBtn = document.getElementById('newDateBtn');
  const resultArea = document.getElementById('bce-result-area');
  
  // Set loading state
  setButtonLoading('calcBtn', true);
  
  if (parsed.empty || !parsed.valid) {
    setButtonLoading('calcBtn', false);
    resultEl.textContent="Please enter a valid year.";
    ratioEl.textContent="";
    resultEl.style.opacity='1';
    resultEl.style.transform='translateY(0)';
    yearInput.classList.add('input-error');
    yearInput.setAttribute('aria-invalid', 'true');
    yearInput.focus();
    setResultActionsVisible('bce-result-actions', false);
    clearResultStatus('bce-result-status');
    if (resultArea) resultArea.classList.remove('hidden');
    return;
  }
  const year = parsed.value;
  if (year < 1) {
    setButtonLoading('calcBtn', false);
    resultEl.textContent = `Please enter a year of 1 or greater for ${era}.`;
    ratioEl.textContent = "";
    resultEl.style.opacity='1';
    resultEl.style.transform='translateY(0)';
    yearInput.classList.add('input-error');
    yearInput.setAttribute('aria-invalid', 'true');
    yearInput.focus();
    setResultActionsVisible('bce-result-actions', false);
    clearResultStatus('bce-result-status');
    if (resultArea) resultArea.classList.remove('hidden');
    return;
  }
  yearInput.classList.remove('input-error');
  yearInput.removeAttribute('aria-invalid');
  const formattedResult = formatBceCeResult(year, era);
  if (!formattedResult) return;
  if (resultArea) resultArea.classList.remove('hidden');
  resultEl.replaceChildren(
    document.createTextNode(formattedResult.mainPrefix),
    Object.assign(document.createElement('strong'), { textContent: `${year} ${era}` }),
    document.createTextNode(formattedResult.mainMiddle),
    Object.assign(document.createElement('strong'), { textContent: formattedResult.mainValue.toLocaleString() }),
    document.createTextNode(formattedResult.mainSuffix)
  );
  ratioEl.replaceChildren(
    document.createTextNode(formattedResult.ratioPrefix),
    Object.assign(document.createElement('strong'), { textContent: formattedResult.formatted }),
    document.createTextNode('.')
  );
  setResultActionsVisible('bce-result-actions', true);
  clearResultStatus('bce-result-status');

  const labelEl = document.querySelector('#bce-card .result-label');

  // Reset starting state for staggered animation
  if (labelEl) {
    labelEl.style.opacity = '0';
    labelEl.style.transform = 'translateY(8px)';
  }
  resultEl.style.opacity='0';
  resultEl.style.transform='translateY(8px)';
  ratioEl.style.opacity='0';
  ratioEl.style.transform='translateY(8px)';

  // Staggered: label first, then main result, then ratio line
  if (labelEl) {
    setTimeout(() => {
      labelEl.style.opacity = '1';
      labelEl.style.transform = 'translateY(0)';
    }, 1000);
  }
  setTimeout(()=>{
    resultEl.style.opacity='1';
    resultEl.style.transform='translateY(0)';
  },1500);
  setTimeout(()=>{
    ratioEl.style.opacity='1';
    ratioEl.style.transform='translateY(0)';
    // Trigger success glow when final result appears
    triggerSuccessGlow('ratio');
  },1850);
  
  // Clear loading state and offer a clear calculate-again action
  setButtonLoading('calcBtn', false);
  if (newDateBtn) newDateBtn.textContent = 'Calculate another';
}
function resetFormBCE() {
  const yearInput = document.getElementById('yearInput');
  if (yearInput) yearInput.value='';
  document.getElementById('resultBCE').textContent='';
  document.getElementById('ratio').textContent='';
  setResultActionsVisible('bce-result-actions', false);
  clearResultStatus('bce-result-status');
  const preset = document.getElementById('presetYears');
  const resultArea = document.getElementById('bce-result-area');
  const newDateBtn = document.getElementById('newDateBtn');
  const ceInput = document.querySelector('input[name="era"][value="CE"]');
  if (preset) preset.selectedIndex = 0;
  if (ceInput) ceInput.checked = true;
  if (resultArea) resultArea.classList.add('hidden');
  if (newDateBtn) newDateBtn.textContent = 'Reset';
  // After reset, keep focus on the Enter date input for quick re-entry
  if (yearInput && typeof yearInput.focus === 'function') {
    yearInput.classList.remove('input-error');
    yearInput.removeAttribute('aria-invalid');
    yearInput.focus();
  }
}

// Modal
let __lastFocused = null;
let __modalKeyHandler = null;
let __scrollLocked = false;

function lockScroll() {
  if (__scrollLocked) return;
  __scrollLocked = true;
  if (document.documentElement) document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
}

function unlockScroll() {
  if (!__scrollLocked) return;
  __scrollLocked = false;
  if (document.documentElement) document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
}
function openModal() {
  const modal = document.getElementById('infoModal');
  if (!modal) return;
  __lastFocused = document.activeElement;
  
  // Add lazy loading behavior like switchCards
  modal.style.opacity = '0';
  modal.classList.add('show');
  lockScroll();
  
  // Ensure the modal content starts scrolled to the top each time
  const modalCard = modal.querySelector('.modal-card');
  if (modalCard) modalCard.scrollTop = 0;
  
  // Fade in with delay for lazy loading effect (matching card timing)
  setTimeout(() => {
    modal.style.opacity = '1';
  }, 400);
  
  const focusables = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  const closeBtn = modal.querySelector('#modal-close-btn');
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (closeBtn) closeBtn.focus();
  else if (first) first.focus();
  __modalKeyHandler = (e) => {
    if (e.key === 'Escape') { closeModal(); }
    if (e.key === 'Tab') {
      if (focusables.length === 0) { e.preventDefault(); return; }
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  document.addEventListener('keydown', __modalKeyHandler);
  modal.addEventListener('click', (ev) => { if (ev.target === modal) closeModal(); }, { once: true });

  // Prevent background interactions
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.pointerEvents = 'none';
  modal.style.pointerEvents = 'auto';
}
function closeModal() {
  const modal = document.getElementById('infoModal');
  if (!modal) return;
  // Fade out before hiding (matching card timing)
  modal.style.opacity = '0';
  setTimeout(() => {
    modal.classList.remove('show');
    unlockScroll();
    if (__modalKeyHandler) { document.removeEventListener('keydown', __modalKeyHandler); __modalKeyHandler = null; }
    if (__lastFocused && typeof __lastFocused.focus === 'function') { __lastFocused.focus(); }
    
    // Restore background interactions
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.pointerEvents = '';
    modal.style.pointerEvents = '';
  }, 400);
}

function openArticleModal1() {
  const modal = document.getElementById('articleModal1');
  if (!modal) return;
  __lastFocused = document.activeElement;
  
  // Add lazy loading behavior like switchCards
  modal.style.opacity = '0';
  modal.classList.add('show');
  const mainInfoModal = document.getElementById('infoModal');
  if (mainInfoModal) mainInfoModal.setAttribute('aria-hidden', 'true');
  
  // Load article content if not already loaded
  loadArticleContent();
  
  const focusables = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  const closeBtn = modal.querySelector('#article-close-btn-1');
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  
  // Fade in with delay for lazy loading effect (matching card timing)
  setTimeout(() => {
    modal.style.opacity = '1';
    if (closeBtn) closeBtn.focus();
    else if (first) first.focus();
  }, 400);
  
  __modalKeyHandler = (e) => {
    if (e.key === 'Escape') { closeArticleModal1(); }
    if (e.key === 'Tab') {
      if (focusables.length === 0) { e.preventDefault(); return; }
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  document.addEventListener('keydown', __modalKeyHandler);
  modal.addEventListener('click', (ev) => { if (ev.target === modal) closeArticleModal1(); }, { once: true });
  
  // Prevent background interactions
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.pointerEvents = 'none';
  modal.style.pointerEvents = 'auto';
  
  // Haptic feedback for modal open
  triggerHaptic('medium');
}

function closeArticleModal1() {
  const modal = document.getElementById('articleModal1');
  if (!modal) return;
  
  // Fade out before hiding (matching card timing)
  modal.style.opacity = '0';
  setTimeout(() => {
    modal.classList.remove('show');
    // When returning from the article summary to the main info modal,
    // ensure the main modal content is scrolled back to the top.
    const mainInfoModal = document.getElementById('infoModal');
    if (mainInfoModal) {
      const mainCard = mainInfoModal.querySelector('.modal-card');
      if (mainCard) mainCard.scrollTop = 0;
    }
    // Remove the article modal's key handler and restore a focus trap on the main info modal
    if (__modalKeyHandler) {
      document.removeEventListener('keydown', __modalKeyHandler);
      __modalKeyHandler = null;
    }

    // Restore background interactions
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.pointerEvents = '';
    modal.style.pointerEvents = '';

    if (mainInfoModal) {
      const focusables = mainInfoModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      const closeBtn = mainInfoModal.querySelector('#modal-close-btn');
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      __modalKeyHandler = (e) => {
        if (e.key === 'Escape') { closeModal(); }
        if (e.key === 'Tab') {
          if (focusables.length === 0) { e.preventDefault(); return; }
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener('keydown', __modalKeyHandler);
      mainInfoModal.addEventListener('click', (ev) => { if (ev.target === mainInfoModal) closeModal(); }, { once: true });
      
      // Re-apply background interaction prevention for main modal
      document.body.style.pointerEvents = 'none';
      mainInfoModal.style.pointerEvents = 'auto';
      mainInfoModal.setAttribute('aria-hidden', 'false');
    }
    if (__lastFocused && typeof __lastFocused.focus === 'function') { __lastFocused.focus(); }
  }, 400);
}

// Utility: Haptic feedback for mobile devices
function triggerHaptic(type = 'light') {
  if ('vibrate' in navigator) {
    switch(type) {
      case 'light':
        navigator.vibrate(10);
        break;
      case 'medium':
        navigator.vibrate(15);
        break;
      case 'strong':
        navigator.vibrate([20, 10, 20]);
        break;
    }
  }
}

// Utility: Lazy load article content
function loadArticleContent() {
  const articleModal = document.getElementById('articleModal1');
  if (!articleModal) return;
  
  // Check if content is already loaded
  if (articleModal.dataset.loaded === 'true') return;
  
  // Mark as loaded
  articleModal.dataset.loaded = 'true';
  
  // Content is already in HTML, but we could load it via AJAX here
  // For now, we'll just trigger a subtle animation when first opened
  const modalCard = articleModal.querySelector('.modal-card');
  if (modalCard) {
    modalCard.style.opacity = '0.95';
    setTimeout(() => {
      modalCard.style.opacity = '1';
    }, 50);
  }
}

// Keyboard shortcuts and input sanitation
try {
  document.getElementById('age').addEventListener('keydown', (e) => { if (e.key === 'Enter') convert(); });
  document.getElementById('yearInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') calculateYears(); });
  document.querySelectorAll('input[name="era"]').forEach((radio) => {
    radio.addEventListener('keydown', (e) => { if (e.key === 'Enter') calculateYears(); });
  });
  document.getElementById('yearInput').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/,/g, ''); });
} catch {}

// Gently prevent double-tap zoom on touch devices while allowing normal taps and pinch-zoom
let __lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - __lastTouchEnd <= 300) {
    e.preventDefault();
  }
  __lastTouchEnd = now;
}, { passive: false });

// Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js').catch((error) => {
    console.error('Service worker registration failed:', error);
  });
}

// Wire events (no inline handlers)
window.addEventListener('DOMContentLoaded', () => {
  const byId = (id) => document.getElementById(id);
  const on = (el, ev, fn) => { if (el) el.addEventListener(ev, fn); };

  updateConnectionStatus();
  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);

  // Input clear buttons
  const ageClear = byId('age-clear');
  const yearClear = byId('year-clear');
  
  if (ageClear) {
    on(ageClear, 'click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const ageInput = byId('age');
      if (ageInput) {
        ageInput.value = '';
        ageInput.focus();
        // Clear any error state
        const err = byId('age-error');
        if (err) err.textContent = '';
        ageInput.removeAttribute('aria-invalid');
        ageInput.classList.remove('input-error');
      }
    });
  }
  
  if (yearClear) {
    on(yearClear, 'click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const yearInput = byId('yearInput');
      if (yearInput) {
        yearInput.value = '';
        yearInput.focus();
        // Clear any error state
        yearInput.classList.remove('input-error');
        yearInput.removeAttribute('aria-invalid');
      }
    });
  }

  // Hide the "How to install" hint if already running as an installed app
  try {
    const isStandalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    const isIOSStandalone = window.navigator && window.navigator.standalone;
    if (isStandalone || isIOSStandalone) {
      const installHint = document.querySelector('.home-install-note');
      if (installHint) installHint.style.display = 'none';
    }
  } catch {}

  on(byId('age-calc-btn'), 'click', (e) => { 
    e.preventDefault(); 
    triggerHaptic('light'); // Haptic feedback for calculation button
    convert(); 
  });
  // Clear age errors as the user types
  const ageInput = byId('age');
  if (ageInput) {
    ageInput.addEventListener('input', () => {
      const err = byId('age-error');
      if (err) err.textContent = '';
      ageInput.removeAttribute('aria-invalid');
      ageInput.classList.remove('input-error');
      setResultActionsVisible('age-result-actions', false);
      clearResultStatus('age-result-status');
    });
  }
  on(byId('reset-btn'), 'click', (e) => { e.preventDefault(); resetForm(); });
  on(byId('age-copy-btn'), 'click', (e) => {
    e.preventDefault();
    const result = byId('result');
    if (result) copyOrShareResult(`My age in Jehovah's eyes: ${result.textContent}`, 'age-result-status');
  });
  on(byId('age-share-btn'), 'click', (e) => {
    e.preventDefault();
    const result = byId('result');
    if (result) copyOrShareResult(`My age in Jehovah's eyes: ${result.textContent}`, 'age-result-status', true);
  });
  on(byId('home-age-btn'), 'click', (e) => { e.preventDefault(); switchCards('home-card', 'age-card'); });
  on(byId('home-bce-btn'), 'click', (e) => { e.preventDefault(); switchCards('home-card', 'bce-card'); });
  on(byId('home-timeline-btn'), 'click', (e) => { e.preventDefault(); switchCards('home-card', 'timeline-card'); });
  on(byId('home-about-btn'), 'click', (e) => { e.preventDefault(); switchCards('home-card', 'about-card'); });
  on(byId('age-home-btn'), 'click', (e) => { e.preventDefault(); switchCards('age-card', 'home-card'); });
  on(byId('age-top-home-btn'), 'click', (e) => { e.preventDefault(); switchCards('age-card', 'home-card'); });
  on(byId('bce-home-btn'), 'click', (e) => { e.preventDefault(); switchCards('bce-card', 'home-card'); });
  on(byId('bce-top-home-btn'), 'click', (e) => { e.preventDefault(); switchCards('bce-card', 'home-card'); });
  on(byId('timeline-home-btn'), 'click', (e) => { e.preventDefault(); switchCards('timeline-card', 'home-card'); });
  on(byId('timeline-top-home-btn'), 'click', (e) => { e.preventDefault(); switchCards('timeline-card', 'home-card'); });
  on(byId('about-top-home-btn'), 'click', (e) => { e.preventDefault(); switchCards('about-card', 'home-card'); });
  on(byId('about-home-btn'), 'click', (e) => { e.preventDefault(); switchCards('about-card', 'home-card'); });
  on(byId('calcBtn'), 'click', (e) => { 
    e.preventDefault(); 
    triggerHaptic('light'); // Haptic feedback for BCE calculation button
    calculateYears(); 
  });
  on(byId('newDateBtn'), 'click', (e) => { e.preventDefault(); resetFormBCE(); });
  on(byId('bce-copy-btn'), 'click', (e) => {
    e.preventDefault();
    const result = byId('resultBCE');
    const ratio = byId('ratio');
    if (result && ratio) {
      copyOrShareResult(`${result.textContent} ${ratio.textContent}`, 'bce-result-status');
    }
  });
  on(byId('bce-share-btn'), 'click', (e) => {
    e.preventDefault();
    const result = byId('resultBCE');
    const ratio = byId('ratio');
    if (result && ratio) {
      copyOrShareResult(`${result.textContent} ${ratio.textContent}`, 'bce-result-status', true);
    }
  });
  on(byId('timeline-calc-btn'), 'click', (e) => {
    e.preventDefault();
    calculateTimeline();
  });
  on(byId('timeline-reset-btn'), 'click', (e) => {
    e.preventDefault();
    resetTimeline();
  });
  on(byId('timeline-copy-btn'), 'click', (e) => {
    e.preventDefault();
    const selectedDate = byId('timeline-selected-date');
    const position = byId('timeline-position');
    const humanResult = byId('timeline-human-result');
    if (selectedDate && position && humanResult) {
      copyOrShareResult(`${selectedDate.textContent} — ${position.textContent}. ${humanResult.textContent}`, 'timeline-result-status');
    }
  });
  on(byId('timeline-share-btn'), 'click', (e) => {
    e.preventDefault();
    const selectedDate = byId('timeline-selected-date');
    const position = byId('timeline-position');
    const humanResult = byId('timeline-human-result');
    if (selectedDate && position && humanResult) {
      copyOrShareResult(`${selectedDate.textContent} — ${position.textContent}. ${humanResult.textContent}`, 'timeline-result-status', true);
    }
  });
  on(byId('home-info-btn'), 'click', (e) => { 
    e.preventDefault(); 
    triggerHaptic('medium'); // Haptic feedback for modal open
    openModal(); 
  });
  on(byId('modal-close-btn'), 'click', (e) => { e.preventDefault(); closeModal(); });

  // Article summary modal (from link in Time Explained)
  on(byId('open-article-modal-1'), 'click', (e) => { e.preventDefault(); openArticleModal1(); });
  on(byId('article-close-btn-1'), 'click', (e) => { e.preventDefault(); closeArticleModal1(); });

  // Share this app (native share with clipboard fallback)
  const shareBtn = byId('home-share-btn');
  const shareStatus = byId('home-share-status');
  const clearShareStatusSoon = () => {
    if (!shareStatus) return;
    setTimeout(() => { shareStatus.textContent = ''; }, 2500);
  };
  on(shareBtn, 'click', async (e) => {
    e.preventDefault();
    if (!shareStatus) return;
    const shareUrl = window.location.href;
    const shareText = "Take a fresh look at time from Jehovah's perspective with this simple web app.";
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Jehovah’s View of Time",
          text: shareText,
          url: shareUrl
        });
        shareStatus.textContent = 'Share sheet opened.';
        clearShareStatusSoon();
        return;
      }
    } catch (err) {
      // If the user cancels or share fails, fall through to clipboard attempt
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        shareStatus.textContent = 'Link copied to clipboard.';
      } else {
        const tmp = document.createElement('input');
        tmp.value = shareUrl;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
        shareStatus.textContent = 'Link copied to clipboard.';
      }
    } catch (err2) {
      shareStatus.textContent = 'Sharing not available on this device.';
    }
    clearShareStatusSoon();
  });

  const presetYears = byId('presetYears');
  if (presetYears) {
    presetYears.addEventListener('change', (e) => {
      const select = e.target;
      const value = select.value;
      if (!value) return;
      const selected = select.options[select.selectedIndex];
      const era = selected.getAttribute('data-era') || 'CE';
      const yearInput = byId('yearInput');
      const eraInput = document.querySelector(`input[name="era"][value="${era}"]`);
      if (yearInput) yearInput.value = value;
      if (eraInput) eraInput.checked = true;
      // Immediately perform the calculation so the user sees a result
      calculateYears();
    });
  }

  const timelinePreset = byId('timeline-preset');
  if (timelinePreset) {
    timelinePreset.addEventListener('change', (e) => {
      const select = e.target;
      const selected = select.options[select.selectedIndex];
      const value = Number(select.value);
      const era = selected.getAttribute('data-era') || 'CE';
      if (Number.isFinite(value)) updateTimeline(value, era);
    });
  }

  const timelineYear = byId('timeline-year');
  if (timelineYear) {
    timelineYear.addEventListener('input', () => {
      clearTimelineError();
      timelineYear.value = timelineYear.value.replace(/,/g, '');
    });
    timelineYear.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') calculateTimeline();
    });
  }

  const timelineClear = byId('timeline-year-clear');
  on(timelineClear, 'click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (timelineYear) {
      timelineYear.value = '';
      timelineYear.focus();
      clearTimelineError();
    }
  });

  resetTimeline();

  // Clear BCE/CE input error state on change
  const yearInputField = byId('yearInput');
  if (yearInputField) {
    yearInputField.addEventListener('input', () => {
      yearInputField.classList.remove('input-error');
      yearInputField.removeAttribute('aria-invalid');
      setResultActionsVisible('bce-result-actions', false);
      clearResultStatus('bce-result-status');
    });
  }

  // Install button (Chrome/Edge only)
  let deferredPrompt = null;
  const installBtn = byId('install-btn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.classList.remove('hidden');
  });
  on(installBtn, 'click', async (e) => {
    e.preventDefault();
    if (!deferredPrompt) return;
    installBtn.classList.add('hidden');
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch (error) {
      console.error('Install prompt failed:', error);
    }
    deferredPrompt = null;
  });
  window.addEventListener('appinstalled', () => {
    if (installBtn) installBtn.classList.add('hidden');
    deferredPrompt = null;
  });
});

window.JVTTest = {
  computeJehovahAge,
  computeBceCeDiff,
  formatBceCeResult,
  computeTimelinePosition,
  parseNumericInput
};

})();
