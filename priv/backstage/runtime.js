// SPDX-License-Identifier: Apache-2.0

// The development runtime page: polls the app's BEAM snapshot every two
// seconds while the tab is visible. Every value is set as text.
(() => {
  const root = document.getElementById('runtime');
  const source = root.dataset.source;
  const status = document.getElementById('runtime-status');
  let previous = null;

  const el = (tag, attributes = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attributes)) {
      if (key === 'style') node.setAttribute('style', value);
      else node[key] = value;
    }
    for (const child of children) node.append(child instanceof Node ? child : String(child));
    return node;
  };
  const bytes = (n) => {
    const units = ['B', 'KiB', 'MiB', 'GiB'];
    let i = 0;
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
    return (i === 0 ? Math.round(n) : n.toFixed(1)) + ' ' + units[i];
  };
  const count = (n) => Number(n).toLocaleString();
  const duration = (ms) => {
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
    return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : m ? `${m}m ${s % 60}s` : `${s}s`;
  };
  const stat = (value, label) => el('div', { className: 'stat' }, el('b', {}, value), el('span', {}, label));
  const meter = (used, limit) => {
    const share = limit ? used / limit : 0;
    const percent = share * 100;
    return el('div', {},
      el('div', { className: 'meter' + (share > 0.8 ? ' high' : '') },
        el('i', { style: `width:${Math.min(100, percent)}%` })),
      el('span', {}, (percent < 0.1 && percent > 0 ? '< 0.1' : percent.toFixed(1)) + '% used'));
  };
  // `classes` names a class for some columns, by index.
  const table = (heads, rows, numeric = [], classes = {}) => {
    const cls = (i) => [numeric.includes(i) ? 'num' : '', classes[i] || ''].join(' ').trim();
    return el('table', { className: 'grid' },
      el('thead', {}, el('tr', {}, ...heads.map((h, i) => el('th', { className: cls(i) }, h)))),
      el('tbody', {}, ...rows.map((cells) => el('tr', {}, ...cells.map((c, i) => el('td', { className: cls(i) }, c))))));
  };
  const panel = (title, ...content) => el('section', { className: 'panel' }, el('h2', {}, title), ...content);
  const processes = (list, key) => table(
    ['Process', 'Current function', key === 'memory' ? 'Memory' : 'Reductions', 'Queue'],
    list.map((p) => [el('span', { className: 'mono' }, p.name), el('span', { className: 'mono' }, p.current),
      key === 'memory' ? bytes(p.memory) : count(p.reductions), count(p.queue)]),
    [2, 3]);

  const colours = { processes: 'var(--post)', binary: 'var(--get)', ets: 'var(--put)', atom: 'var(--delete)', code: 'var(--code)', other: 'var(--muted)' };

  function render(data, rates) {
    const memory = data.memory;
    const other = Math.max(0, memory.total - memory.processes - memory.binary - memory.ets - memory.atom - memory.code);
    const parts = { processes: memory.processes, binary: memory.binary, ets: memory.ets, atom: memory.atom, code: memory.code, other };
    const counts = data.counts;
    root.replaceChildren(
      el('div', { className: 'stats' },
        stat(duration(data.system.uptime_ms), 'Uptime'),
        stat(count(counts.processes[0]), 'Processes'),
        stat(bytes(memory.total), 'Memory'),
        stat(count(data.load.run_queue), 'Run queue'),
        stat(rates ? count(Math.round(rates.reductions)) : '…', 'Reductions per second'),
        stat(`${data.system.schedulers}`, 'Schedulers online')),
      panel('Memory',
        el('div', { className: 'memory-bar', role: 'img', ariaLabel: 'Memory by kind' },
          ...Object.entries(parts).map(([k, v]) => el('i', { title: `${k}: ${bytes(v)}`, style: `width:${(v / memory.total) * 100}%;background:${colours[k]}` }))),
        el('ul', { className: 'legend' }, ...Object.entries(parts).map(([k, v]) => el('li', { style: `--swatch:${colours[k]}` }, `${k} ${bytes(v)}`)))),
      el('div', { className: 'two' },
        panel('Limits', table(['Kind', 'Used', 'Limit', ''],
          [['Processes', 'processes'], ['Ports', 'ports'], ['Atoms', 'atoms'], ['ETS tables', 'ets']].map(([label, key]) =>
            [label, count(counts[key][0]), count(counts[key][1]), meter(counts[key][0], counts[key][1])]), [1, 2], { 3: 'use' })),
        panel('Load', table(['Measure', 'Value'], [
          ['Garbage collections per second', rates ? count(Math.round(rates.gc)) : '…'],
          ['Bytes reclaimed', bytes(data.load.reclaimed_bytes)],
          ['Input per second', rates ? bytes(rates.input) : '…'],
          ['Output per second', rates ? bytes(rates.output) : '…'],
          ['Total input', bytes(data.load.io_input_bytes)],
          ['Total output', bytes(data.load.io_output_bytes)]], [1]))),
      data.queued.length
        ? panel('Processes with waiting messages', processes(data.queued, 'memory'))
        : el('p', { className: 'quiet' }, 'No process has messages waiting.'),
      panel('Most memory', processes(data.top_memory, 'memory')),
      panel('Most work', processes(data.top_reductions, 'reductions')),
      el('div', { className: 'two' },
        panel('System', table(['', ''], [
          ['Erlang/OTP', data.system.otp_release], ['ERTS', data.system.erts], ['Operating system', data.system.os],
          ['Logical processors', data.system.logical_processors ?? 'unknown'], ['Node', data.system.node]])),
        panel('Applications', table(['Name', 'Version', 'Description'],
          data.applications.map((a) => [a.name, a.version, a.description])))));
  }

  async function poll() {
    if (document.hidden) { status.textContent = 'Paused while the tab is hidden.'; return; }
    try {
      const response = await fetch(source, { cache: 'no-store' });
      const data = await response.json();
      const now = performance.now();
      let rates = null;
      if (previous) {
        const seconds = (now - previous.at) / 1000;
        rates = {
          reductions: (data.load.reductions - previous.data.load.reductions) / seconds,
          gc: (data.load.garbage_collections - previous.data.load.garbage_collections) / seconds,
          input: (data.load.io_input_bytes - previous.data.load.io_input_bytes) / seconds,
          output: (data.load.io_output_bytes - previous.data.load.io_output_bytes) / seconds,
        };
      }
      previous = { at: now, data };
      render(data, rates);
      status.textContent = 'Updated ' + new Date().toLocaleTimeString() + '. Refreshes every 2 seconds.';
    } catch (_) {
      status.textContent = 'The app is not answering. It may be restarting.';
    }
  }
  poll();
  setInterval(poll, 2000);
  document.addEventListener('visibilitychange', poll);
})();
