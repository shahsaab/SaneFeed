const PRESETS = {
  doomers: [
    'saas is dead',
    'software is dead',
    'coding is dead',
    'ai will replace',
    'developers are obsolete'
  ],
  bait: [
    'comment "interested"',
    'drop a comment',
    'repost if you agree',
    'agree?',
    'thoughts? 👇'
  ],
  cliches: [
    'humbled to announce',
    'thrilled to announce',
    'what it taught me about b2b'
  ]
};

const els = {
  enabledToggle: document.getElementById('enabledToggle'),
  wholeWordToggle: document.getElementById('wholeWordToggle'),
  addForm: document.getElementById('addForm'),
  keywordInput: document.getElementById('keywordInput'),
  keywordList: document.getElementById('keywordList'),
  keywordCount: document.getElementById('keywordCount'),
  clearAllBtn: document.getElementById('clearAllBtn'),
  statsDot: document.getElementById('statsDot'),
  statsText: document.getElementById('statsText'),
  exportBtn: document.getElementById('exportBtn'),
  importBtn: document.getElementById('importBtn'),
  importFile: document.getElementById('importFile'),
  toast: document.getElementById('toast'),
  segButtons: Array.from(document.querySelectorAll('.seg-btn')),
  presetButtons: Array.from(document.querySelectorAll('.preset-btn'))
};

let state = {
  enabled: true,
  keywords: [],
  displayMode: 'hide',
  wholeWord: false
};

let toastTimer = null;

function showToast(msg, isError = false) {
  els.toast.textContent = msg;
  els.toast.style.color = isError ? '#dc2626' : '#16a34a';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.textContent = '';
  }, 2200);
}

function saveState(toastMsg) {
  chrome.storage.sync.set(state, () => {
    if (toastMsg) showToast(toastMsg);
    refreshTabStats();
  });
}

function renderKeywords() {
  els.keywordCount.textContent = String(state.keywords.length);
  els.clearAllBtn.style.visibility = state.keywords.length > 0 ? 'visible' : 'hidden';
  els.keywordList.innerHTML = '';

  if (state.keywords.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No muted phrases yet. Add one above or try a quick preset.';
    els.keywordList.appendChild(empty);
    return;
  }

  state.keywords.forEach((word) => {
    const chip = document.createElement('span');
    chip.className = 'chip';

    const text = document.createElement('span');
    text.className = 'chip-text';
    text.textContent = word;
    text.title = word;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'chip-remove';
    removeBtn.textContent = '×';
    removeBtn.setAttribute('aria-label', `Remove ${word}`);
    removeBtn.addEventListener('click', () => {
      state.keywords = state.keywords.filter((k) => k !== word);
      renderKeywords();
      saveState('Removed');
    });

    chip.appendChild(text);
    chip.appendChild(removeBtn);
    els.keywordList.appendChild(chip);
  });
}

function renderControls() {
  els.enabledToggle.checked = state.enabled;
  els.wholeWordToggle.checked = state.wholeWord;
  els.segButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === state.displayMode);
  });
}

function addKeywords(rawList, label) {
  const normalized = rawList
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean);

  const existing = new Set(state.keywords);
  let added = 0;

  for (const word of normalized) {
    if (!existing.has(word)) {
      state.keywords.push(word);
      existing.add(word);
      added += 1;
    }
  }

  if (added > 0) {
    renderKeywords();
    saveState(label || `Added ${added} phrase${added > 1 ? 's' : ''}`);
  } else {
    showToast('Already in your list');
  }
}

function refreshTabStats() {
  if (!state.enabled) {
    els.statsDot.className = 'stats-dot paused';
    els.statsText.textContent = 'Filtering is paused';
    return;
  }

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab?.id) {
      els.statsDot.className = 'stats-dot';
      els.statsText.textContent = 'Open linkedin.com to filter your feed';
      return;
    }

    chrome.tabs.sendMessage(tab.id, { type: 'GET_STATS' }, (response) => {
      if (chrome.runtime.lastError || !response?.isLinkedIn) {
        els.statsDot.className = 'stats-dot';
        els.statsText.textContent = 'Open linkedin.com to filter your feed';
        return;
      }

      const n = response.hiddenCount || 0;
      els.statsDot.className = 'stats-dot active';
      els.statsText.textContent =
        n === 1 ? '1 post muted on this page' : `${n} posts muted on this page`;
    });
  });
}

// Event listeners
els.addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = els.keywordInput.value;
  if (!raw.trim()) return;

  const parts = raw.split(',');
  addKeywords(parts);
  els.keywordInput.value = '';
  els.keywordInput.focus();
});

els.enabledToggle.addEventListener('change', () => {
  state.enabled = els.enabledToggle.checked;
  saveState(state.enabled ? 'Filtering active' : 'Filtering paused');
});

els.wholeWordToggle.addEventListener('change', () => {
  state.wholeWord = els.wholeWordToggle.checked;
  saveState('Match mode updated');
});

els.segButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.displayMode = btn.dataset.mode;
    renderControls();
    saveState(state.displayMode === 'hide' ? 'Hiding posts' : 'Collapsing posts');
  });
});

els.presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const presetKey = btn.dataset.preset;
    const words = PRESETS[presetKey] || [];
    addKeywords(words, 'Preset added');
  });
});

els.clearAllBtn.addEventListener('click', () => {
  state.keywords = [];
  renderKeywords();
  saveState('Cleared all phrases');
});

els.exportBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sanefeed-filters.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Exported JSON');
});

els.importBtn.addEventListener('click', () => {
  els.importFile.click();
});

els.importFile.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!Array.isArray(parsed.keywords)) {
        throw new Error('Invalid format');
      }
      state.keywords = Array.from(
        new Set(
          parsed.keywords
            .filter((k) => typeof k === 'string')
            .map((k) => k.trim().toLowerCase())
            .filter(Boolean)
        )
      );
      if (typeof parsed.enabled === 'boolean') state.enabled = parsed.enabled;
      if (parsed.displayMode === 'hide' || parsed.displayMode === 'collapse') {
        state.displayMode = parsed.displayMode;
      }
      if (typeof parsed.wholeWord === 'boolean') state.wholeWord = parsed.wholeWord;

      renderControls();
      renderKeywords();
      saveState('Imported filters');
    } catch {
      showToast('Invalid JSON file', true);
    } finally {
      els.importFile.value = '';
    }
  };
  reader.readAsText(file);
});

// Initialize
chrome.storage.sync.get(
  {
    enabled: true,
    keywords: [],
    displayMode: 'hide',
    wholeWord: false
  },
  (data) => {
    state = data;
    renderControls();
    renderKeywords();
    refreshTabStats();
  }
);
