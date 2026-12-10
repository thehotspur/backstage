// SPDX-License-Identifier: Apache-2.0

// The app watcher page. `hotspur serve` keeps a journal of what it built
// (polled here); the app itself streams view and stylesheet edits. Both
// land in one timeline. Every value is set as text.
(() => {
  const root = document.getElementById('watcher');
  const journalUrl = root.dataset.journal;
  const banner = document.getElementById('watcher-banner');
  const list = document.getElementById('watcher-events');
  let journal = [];
  let journalText = '[]';
  let live = [];
  let streaming = false;
  // Output sections people opened, so a redraw keeps them open.
  const opened = new Set();

  const kinds = {
    building: ['busy', 'Building'],
    built: ['ok', 'Built'],
    build_failed: ['bad', 'Build failed'],
    rejected: ['bad', 'Change rejected'],
    started: ['ok', 'App started'],
    start_failed: ['bad', 'App did not start'],
    page: ['view', 'View changed'],
    css: ['view', 'Stylesheet changed'],
    connected: ['view', 'Page connected'],
  };
  const el = (tag, className, ...children) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const child of children) node.append(child instanceof Node ? child : String(child));
    return node;
  };

  function show(text, tone, detail) {
    banner.className = 'banner ' + tone;
    banner.replaceChildren(el('strong', '', text), el('span', 'quiet', detail || ''));
  }

  function render() {
    const latest = journal[0];
    if (latest) {
      const when = new Date(latest.at).toLocaleTimeString();
      switch (latest.kind) {
        case 'building': show('Building the change…', 'busy', `Started at ${when}.`); break;
        case 'build_failed': show('The last change does not build.', 'bad', 'The app is still serving the previous build. Fix the error below and save.'); break;
        case 'rejected': show('The last change was not used.', 'bad', 'The app is still serving the previous build.'); break;
        case 'start_failed': show('The changed app did not start.', 'bad', 'Save a fix and serve will try again.'); break;
        default: show('Serving the latest build.', 'ok', `Last change at ${when}.`);
      }
    } else if (streaming) {
      show('Watching for changes.', 'ok', 'Nothing has been rebuilt since serve started.');
    } else {
      show('Not watching.', '', 'Start the app with hotspur serve to watch rebuilds and view edits.');
    }
    const events = [...journal.map((e) => ({ ...e, source: 'serve' })), ...live]
      .sort((a, b) => b.at - a.at).slice(0, 60);
    list.replaceChildren(...events.map((event) => {
      const [tone, label] = kinds[event.kind] || ['', event.kind];
      const detail = el('div', '');
      if (event.files && event.files.length) {
        detail.append(el('ul', 'files mono', ...event.files.map((f) => el('li', '', f))));
      }
      if (event.output && event.output.length) {
        const pre = el('pre', 'output mono', event.output.join('\n'));
        if (event.kind === 'build_failed' && event === journal[0]) {
          detail.append(pre);
        } else {
          const key = event.kind + ':' + event.at;
          const section = el('details', '', el('summary', '', 'Output'), pre);
          section.open = opened.has(key);
          section.addEventListener('toggle', () => {
            if (section.open) opened.add(key); else opened.delete(key);
          });
          detail.append(section);
        }
      }
      return el('li', '', el('time', '', new Date(event.at).toLocaleTimeString()), el('span', 'kind ' + tone, label), detail);
    }));
    if (!events.length) list.replaceChildren(el('li', 'quiet', 'No events yet. Edit a file to see it here.'));
  }

  async function poll() {
    try {
      const response = await fetch(journalUrl, { cache: 'no-store' });
      const text = await response.text();
      // Redraw only when serve wrote something new, so scrolling, selected
      // text and open sections stay put between polls.
      if (text === journalText) return;
      journalText = text;
      journal = JSON.parse(text);
    } catch (_) { return; /* the app is restarting */ }
    render();
  }

  const stream = new EventSource(root.dataset.stream);
  stream.addEventListener('hello', () => {
    streaming = true;
    live.unshift({ kind: 'connected', at: Date.now(), files: [] });
    render();
  });
  for (const kind of ['page', 'css']) {
    stream.addEventListener(kind, (event) => {
      live.unshift({ kind, at: Date.now(), files: event.data.split('\n').slice(0, 20) });
      live = live.slice(0, 40);
      render();
    });
  }
  stream.onerror = () => { streaming = false; render(); };
  render();
  poll();
  setInterval(poll, 1500);
})();
