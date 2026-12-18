(() => {
  const POST_SELECTORS = [
    'div.feed-shared-update-v2',
    '[data-id^="urn:li:activity"]',
    '[data-urn^="urn:li:activity"]',
    'main [role="listitem"]'
  ].join(', ');

  let settings = {
    enabled: true,
    keywords: [],
    displayMode: 'hide',
    wholeWord: false
  };

  let compiledMatchers = [];
  let hiddenCount = 0;
  let lastReportedCount = -1;
  let lastReportedEnabled = null;
  let debounceTimer = null;

  // Track placeholders and user-revealed posts without mutating React internals
  const postPlaceholders = new WeakMap();
  const manuallyRevealed = new WeakSet();
  const managedPosts = new Set();

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function compileMatchers() {
    compiledMatchers = (settings.keywords || [])
      .map((kw) => kw.trim().toLowerCase())
      .filter(Boolean)
      .map((kw) => {
        if (settings.wholeWord) {
          return {
            keyword: kw,
            test: (text) => new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i').test(text)
          };
        }
        return {
          keyword: kw,
          test: (text) => text.includes(kw)
        };
      });
  }

  function isSinglePostPage() {
    return window.location.pathname.startsWith('/feed/update/');
  }

  function getFeedPosts() {
    const candidates = Array.from(document.querySelectorAll(POST_SELECTORS));
    if (candidates.length === 0) return [];

    const candidateSet = new Set(candidates);
    const topLevelPosts = [];

    for (const el of candidates) {
      // Skip elements that are placeholders or inside another matched feed post
      if (el.classList.contains('sanefeed-placeholder')) continue;

      let parent = el.parentElement;
      let isNested = false;
      while (parent) {
        if (candidateSet.has(parent)) {
          isNested = true;
          break;
        }
        parent = parent.parentElement;
      }

      if (!isNested) {
        // Ensure it looks like an actual post card with text content
        const textLen = (el.textContent || '').trim().length;
        if (textLen > 20) {
          topLevelPosts.push(el);
        }
      }
    }

    return topLevelPosts;
  }

  function removePlaceholder(post) {
    const placeholder = postPlaceholders.get(post);
    if (placeholder && placeholder.parentNode) {
      placeholder.parentNode.removeChild(placeholder);
    }
    postPlaceholders.delete(post);
  }

  function createPlaceholder(post, matchedKeyword) {
    const bar = document.createElement('div');
    bar.className = 'sanefeed-placeholder';
    bar.setAttribute('data-sanefeed-placeholder', 'true');

    const textWrap = document.createElement('div');
    textWrap.className = 'sanefeed-placeholder-text';

    const badge = document.createElement('span');
    badge.className = 'sanefeed-badge';
    badge.textContent = 'SaneFeed';

    const label = document.createElement('span');
    label.appendChild(document.createTextNode('Muted post matching '));

    const kwEl = document.createElement('span');
    kwEl.className = 'sanefeed-keyword';
    kwEl.textContent = `"${matchedKeyword}"`;

    label.appendChild(kwEl);
    textWrap.appendChild(badge);
    textWrap.appendChild(label);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sanefeed-reveal-btn';
    btn.textContent = 'Show';
    btn.addEventListener('click', () => {
      manuallyRevealed.add(post);
      post.classList.remove('sanefeed-hidden');
      removePlaceholder(post);
      recountHidden();
    });

    bar.appendChild(textWrap);
    bar.appendChild(btn);
    return bar;
  }

  function unhidePost(post) {
    post.classList.remove('sanefeed-hidden');
    removePlaceholder(post);
    managedPosts.delete(post);
  }

  function hidePost(post, matchedKeyword) {
    post.classList.add('sanefeed-hidden');
    managedPosts.add(post);

    if (settings.displayMode === 'collapse') {
      const existing = postPlaceholders.get(post);
      if (existing) {
        const kwEl = existing.querySelector('.sanefeed-keyword');
        if (kwEl) kwEl.textContent = `"${matchedKeyword}"`;
      } else if (post.parentNode) {
        const placeholder = createPlaceholder(post, matchedKeyword);
        post.parentNode.insertBefore(placeholder, post);
        postPlaceholders.set(post, placeholder);
      }
    } else {
      removePlaceholder(post);
    }
  }

  function reportBadge() {
    if (hiddenCount === lastReportedCount && settings.enabled === lastReportedEnabled) {
      return;
    }
    lastReportedCount = hiddenCount;
    lastReportedEnabled = settings.enabled;

    try {
      chrome.runtime.sendMessage(
        {
          type: 'UPDATE_BADGE',
          count: hiddenCount,
          enabled: settings.enabled
        },
        () => {
          void chrome.runtime.lastError;
        }
      );
    } catch {
      // Extension context may be invalidated after reload
    }
  }

  function recountHidden() {
    let count = 0;
    for (const post of managedPosts) {
      if (!document.contains(post)) {
        removePlaceholder(post);
        managedPosts.delete(post);
        continue;
      }
      if (post.classList.contains('sanefeed-hidden')) {
        count += 1;
      }
    }
    hiddenCount = count;
    reportBadge();
  }

  function filterFeed() {
    // Clean up detached posts first
    for (const post of managedPosts) {
      if (!document.contains(post)) {
        removePlaceholder(post);
        managedPosts.delete(post);
      }
    }

    if (!settings.enabled || compiledMatchers.length === 0 || isSinglePostPage()) {
      for (const post of Array.from(managedPosts)) {
        unhidePost(post);
      }
      hiddenCount = 0;
      reportBadge();
      return;
    }

    const posts = getFeedPosts();
    for (const post of posts) {
      if (manuallyRevealed.has(post)) {
        continue;
      }

      const text = (post.textContent || '').toLowerCase();
      const match = compiledMatchers.find((m) => m.test(text));

      if (match) {
        hidePost(post, match.keyword);
      } else if (managedPosts.has(post)) {
        unhidePost(post);
      }
    }

    recountHidden();
  }

  function scheduleFilter() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      window.requestAnimationFrame(filterFeed);
    }, 120);
  }

  function loadSettingsAndStart() {
    chrome.storage.sync.get(
      {
        enabled: true,
        keywords: [],
        displayMode: 'hide',
        wholeWord: false
      },
      (data) => {
        settings = data;
        compileMatchers();
        filterFeed();
      }
    );

    const observer = new MutationObserver((mutations) => {
      // Ignore mutations caused solely by SaneFeed's own placeholders
      const relevant = mutations.some((m) => {
        if (m.target instanceof Element && m.target.hasAttribute('data-sanefeed-placeholder')) {
          return false;
        }
        return m.addedNodes.length > 0;
      });

      if (relevant) {
        scheduleFilter();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    window.addEventListener('popstate', scheduleFilter);
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'sync') return;

    let changed = false;
    for (const key of ['enabled', 'keywords', 'displayMode', 'wholeWord']) {
      if (changes[key]) {
        settings[key] = changes[key].newValue;
        changed = true;
      }
    }

    if (changed) {
      compileMatchers();
      filterFeed();
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'GET_STATS') {
      sendResponse({
        hiddenCount,
        enabled: settings.enabled,
        isLinkedIn: true
      });
    }
  });

  loadSettingsAndStart();
})();
