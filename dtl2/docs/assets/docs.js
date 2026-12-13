/* 大统领2：春秋纪元 — 文档馆
   纯静态、无依赖；内容来自 docs-data.js。 */
(() => {
  'use strict';
  const DATA = window.DOCS_DATA;
  if (!DATA?.docs?.length) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const docById = new Map(DATA.docs.map(d => [d.id, d]));
  const fileToId = new Map(DATA.docs.map(d => [d.file.toLowerCase(), d.id]));
  const groups = ['总览', '世界', '系统'];
  const article = $('#doc-article');
  const nav = $('#docs-nav');
  const tocNav = $('#toc-nav');
  const breadcrumb = $('#doc-breadcrumb');
  const meta = $('#doc-meta');
  const searchInput = $('#docs-search-input');
  const searchResults = $('#search-results');
  const sidebar = $('#docs-sidebar');
  const scrim = $('#docs-scrim');
  const menuBtn = $('#docs-menu');
  const progress = $('#docs-progress');
  let current = null;
  let tocLinks = [];
  let headings = [];
  let query = '';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = (s) => String(s ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/[#>*_`~|]/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();
  const slug = (s, i) => `sec-${i}`;

  function inline(text, allowLinks = true) {
    let s = esc(text);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    if (allowLinks) {
      s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, label, href) => {
        const raw = href.trim();
        const isMd = /\.md(?:#.*)?$/i.test(raw);
        const docId = isMd ? fileToId.get(raw.split('#')[0].toLowerCase()) : null;
        if (docId) {
          const target = docById.get(docId);
          const shown = target ? target.title.replace(/^《大统领2：春秋纪元》\s*/, '').replace(/^《|》$/g, '') : label;
          return `<a href="#${docId}" data-doc="${docId}">${esc(shown)}</a>`;
        }
        const safe = /^(https?:|mailto:|#|\.{0,2}\/)/i.test(raw) ? raw : '#';
        return `<a href="${esc(safe)}"${/^https?:/i.test(raw) ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
      });
    }
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    return s;
  }

  function table(lines) {
    const split = (row) => row.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim());
    const head = split(lines[0]);
    const rows = lines.slice(2).map(split);
    const html = [`<div class="table-wrap"><table><thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>`];
    rows.forEach(r => { html.push(`<tr>${head.map((_, i) => `<td>${inline(r[i] || '')}</td>`).join('')}</tr>`); });
    html.push('</tbody></table></div>');
    return html.join('');
  }

  function renderMarkdown(md) {
    const lines = md.replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0, headingIndex = 0;
    const isTableSep = (s) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(s);
    const isBlockStart = (s) => /^(#{1,6}\s|```|>\s?|-\s+|\*\s+|\d+\.\s+|\|)/.test(s) || isTableSep(s);

    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }

      if (/^```/.test(line)) {
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        if (i < lines.length) i++;
        out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
        continue;
      }

      const h = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
      if (h) {
        const level = h[1].length;
        headingIndex++;
        const id = slug(h[2], headingIndex);
        if (level === 2 || level === 3) headings.push({ id, level, text: strip(h[2]) });
        out.push(`<h${level} id="${id}">${inline(h[2], false)}</h${level}>`);
        i++;
        continue;
      }

      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

      if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const buf = [line, lines[i + 1]];
        i += 2;
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) buf.push(lines[i++]);
        out.push(table(buf));
        continue;
      }

      if (/^>\s?/.test(line)) {
        const buf = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
        out.push(`<blockquote>${buf.map(x => `<p>${inline(x)}</p>`).join('')}</blockquote>`);
        continue;
      }

      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ''));
        out.push(`<ul>${items.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`);
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+\.\s+/, ''));
        out.push(`<ol>${items.map(x => `<li>${inline(x)}</li>`).join('')}</ol>`);
        continue;
      }

      const buf = [line];
      i++;
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) buf.push(lines[i++]);
      out.push(`<p>${inline(buf.join(' '))}</p>`);
    }
    return out.join('\n');
  }

  function buildNav() {
    nav.innerHTML = groups.map(g => {
      const items = DATA.docs.filter(d => d.group === g);
      if (!items.length) return '';
      return `<div class="nav-group"><div class="nav-group-title">${esc(g)}</div>${items.map(d => `
        <a class="nav-link" href="#${d.id}" data-doc="${d.id}"><span>${esc(d.title.replace(/^《大统领2：春秋纪元》/, '').replace(/^《/, '').replace(/》$/, ''))}</span><small>${Math.round(d.chars / 1000)}k</small></a>`).join('')}</div>`;
    }).join('');
    $$('.nav-link', nav).forEach(a => a.addEventListener('click', e => { e.preventDefault(); loadDoc(a.dataset.doc); }));
  }

  function buildToc() {
    tocNav.innerHTML = headings.length
      ? headings.map(h => `<a class="toc-link level-${h.level}" href="#${h.id}" data-target="${h.id}">${esc(h.text)}</a>`).join('')
      : '<div class="toc-empty">本页无小节</div>';
    tocLinks = $$('.toc-link', tocNav);
    tocLinks.forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      const el = document.getElementById(a.dataset.target);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }

  function updateActiveNav() {
    $$('.nav-link', nav).forEach(a => a.classList.toggle('active', a.dataset.doc === current));
  }

  function updateToc() {
    if (!headings.length) return;
    const top = (window.scrollY || 0) + 130;
    let active = headings[0];
    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el && el.offsetTop <= top) active = h;
    }
    tocLinks.forEach(a => a.classList.toggle('active', a.dataset.target === active.id));
  }

  function updateProgress() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0}%`;
  }

  function closeMobile() {
    sidebar.classList.remove('open');
    scrim.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = '☰';
  }

  function highlightQuery(q) {
    if (!q || q.length < 1) return;
    const root = article;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (node.parentElement?.closest('pre,code,script,style,mark')) return NodeFilter.FILTER_REJECT;
        return node.nodeValue.toLowerCase().includes(q) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const text = node.nodeValue;
      const frag = document.createDocumentFragment();
      let pos = 0;
      let low = text.toLowerCase();
      let idx;
      while ((idx = low.indexOf(q, pos)) >= 0) {
        if (idx > pos) frag.appendChild(document.createTextNode(text.slice(pos, idx)));
        const mark = document.createElement('mark');
        mark.textContent = text.slice(idx, idx + q.length);
        frag.appendChild(mark);
        pos = idx + q.length;
      }
      if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
      node.parentNode.replaceChild(frag, node);
    });
    const first = article.querySelector('mark');
    if (first) setTimeout(() => first.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  }

  function loadDoc(id, opts = {}) {
    const d = docById.get(id) || docById.get('readme');
    if (!d) return;
    current = d.id;
    if (location.hash !== `#${d.id}`) history.replaceState(null, '', `#${d.id}`);
    headings = [];
    article.innerHTML = renderMarkdown(d.content);
    breadcrumb.textContent = `文档馆 / ${d.group} / ${d.title}`;
    meta.textContent = `${d.chars.toLocaleString('zh-CN')} 字 · 静态文档 · ${d.group}`;
    document.title = `${d.title} · 大统领2 文档馆`;
    buildToc();
    updateActiveNav();
    closeMobile();
    if (opts.keepSearch) highlightQuery(query);
    else {
      query = '';
      if (searchInput) searchInput.value = '';
      if (searchResults) searchResults.hidden = true;
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    }
    setTimeout(() => { updateToc(); updateProgress(); }, 40);
  }

  /* 文档内 .md 链接、外链 */
  article.addEventListener('click', e => {
    const a = e.target.closest('a[data-doc]');
    if (!a) return;
    e.preventDefault();
    loadDoc(a.dataset.doc);
  });

  /* 搜索 */
  function search(q) {
    q = q.trim();
    if (q.length < 1) { searchResults.hidden = true; searchResults.innerHTML = ''; return; }
    const hits = [];
    for (const d of DATA.docs) {
      const titleIdx = d.title.indexOf(q);
      const contentIdx = d.content.indexOf(q);
      if (titleIdx < 0 && contentIdx < 0) continue;
      const idx = contentIdx >= 0 ? contentIdx : 0;
      const raw = d.content.slice(Math.max(0, idx - 32), idx + 110).replace(/\s+/g, ' ');
      hits.push({ d, snippet: strip(raw), score: titleIdx >= 0 ? 0 : 1 });
    }
    hits.sort((a, b) => a.score - b.score || b.d.chars - a.d.chars);
    searchResults.innerHTML = hits.length
      ? hits.slice(0, 9).map(h => `<button class="search-hit" data-doc="${h.d.id}"><b>${esc(h.d.title)}</b><small>${esc(h.snippet)}…</small></button>`).join('')
      : '<div class="search-empty">没有找到相关文档。</div>';
    searchResults.hidden = false;
    $$('.search-hit', searchResults).forEach(b => b.addEventListener('click', () => {
      query = q;
      loadDoc(b.dataset.doc, { keepSearch: true });
      searchResults.hidden = true;
    }));
  }

  let searchTimer = 0;
  searchInput?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => search(searchInput.value), 140);
  });
  searchInput?.addEventListener('keydown', e => {
    if (e.key === 'Escape') { searchInput.value = ''; searchResults.hidden = true; searchInput.blur(); }
    if (e.key === 'Enter') { const first = $('.search-hit', searchResults); if (first) first.click(); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.docs-search') && !e.target.closest('#search-results')) searchResults.hidden = true;
  });

  /* 移动端目录 */
  menuBtn?.addEventListener('click', () => {
    const open = sidebar.classList.toggle('open');
    scrim.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? '×' : '☰';
  });
  scrim?.addEventListener('click', closeMobile);

  /* 滚动 */
  let scrollRaf = 0;
  window.addEventListener('scroll', () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; updateToc(); updateProgress(); });
  }, { passive: true });
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (id && id !== current) loadDoc(id);
  });

  buildNav();
  const initial = location.hash.slice(1);
  loadDoc(initial || 'readme');
  updateProgress();
})();
