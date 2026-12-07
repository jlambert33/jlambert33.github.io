/* Academic site template — renderer.
   Reads data/site.yml (settings and pages) and the data files it lists, then builds the page.
   You should not need to edit this file: change the YAML files in data/. */
(async () => {
const $ = id => document.getElementById(id);
const R0 = document.documentElement;
const S0 = s => (s ?? '').toString();
const esc = s => S0(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url = u => { u = S0(u).trim(); return /^(https?:|mailto:|#|[\w./-]+$)/i.test(u) && !/^javascript:/i.test(u) ? esc(u) : '#'; };
const arr = x => Array.isArray(x) ? x : x ? [x] : [];

/* ---------- tiny Markdown: paragraphs, - lists, **bold**, *italic*, `code`, [text](url), $math$, $$math$$ ---------- */
const MATH = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/;
const inl = s => S0(s).split(MATH).map((p, i) => i % 2 ? esc(p) : esc(p)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${url(u.replace(/&amp;/g,'&'))}">${t}</a>`)
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/`([^`]+)`/g, '<code>$1</code>')).join('');
const md = s => S0(s).trim().split(/\n\s*\n/).filter(Boolean).map(p => {
  const t = p.trim(), L = t.split('\n');
  if (L.every(l => /^\s*-\s+/.test(l))) return `<ul>${L.map(l => `<li>${inl(l.replace(/^\s*-\s+/, ''))}</li>`).join('')}</ul>`;
  if (/^\$\$[\s\S]*\$\$$/.test(t)) return `<div class="eq">${esc(t)}</div>`;
  return `<p>${inl(L.join(' '))}</p>`;
}).join('');

/* ---------- load data ---------- */
const load = async f => { const r = await fetch(f, {cache: 'no-cache'}); if (!r.ok) throw new Error(`${f} (${r.status})`); return jsyaml.load(await r.text(), {schema: jsyaml.CORE_SCHEMA}); };
let SR;
try { SR = await load('data/site.yml'); }
catch (e) { $('main').innerHTML = `<div class="wrap err"><p><b>Could not read data/site.yml.</b> ${esc(e.message)}</p><p>Open the site through a web server (GitHub Pages, or <code>python3 -m http.server</code> in this folder), not as a file.</p></div>`; return; }
const DR = {};
for (const [k, f] of Object.entries(SR.data || {})) { try { DR[k] = await load(f); } catch (e) { console.warn('Data file not loaded:', e.message); DR[k] = null; } }

/* ---------- languages ----------
   With "languages: [en, pt]" in site.yml, any text may be written once (shown in every language)
   or as {en: ..., pt: ...}. A text given in one language only is shown in that language. */
const LANGS = arr(SR.languages).map(S0);
const isTr = o => !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length > 0 && Object.keys(o).every(k => LANGS.includes(k));
const pick = (x, l) => Array.isArray(x) ? x.map(y => pick(y, l)) : isTr(x) ? pick(x[l] ?? x[LANGS.find(k => x[k] != null)], l) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, pick(v, l)])) : x;
const LB = {
  en: {upcoming:'Upcoming', slides:'Slides', video:'Video', current:'Current', former:'Former', theme:'Switch light or dark theme', contact:'Contact', bibtex:'BibTeX', copied:'Copied to the clipboard', copyfail:'Select the text to copy it', bruhat:'Bruhat order on', tap:'tap an element', vex:'vexillary', notvex:'not vexillary', permhelp:'Type a permutation, such as 41532.', permuse:'Use each of 1, …, N exactly once.', other:'Ver em português'},
  pt: {upcoming:'Em breve', slides:'Slides', video:'Vídeo', current:'Atuais', former:'Anteriores', theme:'Alternar tema claro ou escuro', contact:'Contato', bibtex:'BibTeX', copied:'Copiado para a área de transferência', copyfail:'Selecione o texto para copiar', bruhat:'Ordem de Bruhat em', tap:'toque em um elemento', vex:'vexilar', notvex:'não vexilar', permhelp:'Digite uma permutação, como 41532.', permuse:'Use cada um de 1, …, N exatamente uma vez.', other:'View in English'}
};
const LNAME = {en: 'EN', pt: 'PT'};
let S, D, T, lang;
const apply = l => { lang = l; S = pick(SR, l); D = pick(DR, l); T = Object.assign({}, LB.en, LB[l] || {}, S.labels || {}); };
const first = (() => {
  try { const v = localStorage.getItem('site-lang'); if (LANGS.includes(v)) return v; } catch (e) {}
  for (const n of navigator.languages || [navigator.language]) { const m = LANGS.find(k => S0(n).toLowerCase().startsWith(k)); if (m) return m; }
  const d = S0(SR.lang).slice(0, 2); return LANGS.includes(d) ? d : (LANGS[0] || d || 'en');
})();
apply(first);

/* colours, titles */
const C = S.colors || {};
if (C.light) R0.style.setProperty('--l', C.light);
if (C.dark) R0.style.setProperty('--dk', C.dark);
if (C.accent) R0.style.setProperty('--acc', C.accent);
/* fonts (once) */
const FN = S.fonts || {};
if (FN.heading || FN.body) {
  const fam = [FN.heading, FN.body].filter(Boolean).map(f => 'family=' + encodeURIComponent(S0(f)).replace(/%20/g, '+') + ':wght@400;500;600;700').join('&');
  const ln = document.createElement('link'); ln.rel = 'stylesheet'; ln.href = 'https://fonts.googleapis.com/css2?' + fam + '&display=swap'; document.head.appendChild(ln);
  if (FN.heading) R0.style.setProperty('--fh', `"${S0(FN.heading).replace(/"/g, '')}", sans-serif`);
  if (FN.body) R0.style.setProperty('--fb', `"${S0(FN.body).replace(/"/g, '')}", system-ui, sans-serif`);
}


/* ---------- permutations (for the widgets) ---------- */
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map(p => [x, ...p]));
const len = w => { let c = 0; for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) if (w[i] > w[j]) c++; return c; };
const code = w => w.map((x, i) => w.slice(i + 1).filter(y => y < x).length);
const leq = (u, w) => { for (let i = 1; i < w.length; i++) { const a = u.slice(0, i).sort((x,y)=>x-y), b = w.slice(0, i).sort((x,y)=>x-y); for (let k = 0; k < i; k++) if (a[k] > b[k]) return false; } return true; };
const has2143 = w => { const n = w.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) if (w[b] < w[a] && w[a] < w[d] && w[d] < w[c]) return true; return false; };
const tex = (el, s) => { if (window.katex) try { katex.render(s, el, {throwOnError: false}); return; } catch (e) {} el.textContent = s; };

/* ---------- BibTeX ----------
   An entry uses its "bibtex" field when there is one (paste it from MathSciNet, zbMATH, arXiv or the journal).
   Otherwise one is built from the other fields. Work in progress gets no button. */
const deacc = s => S0(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function bibtex(p) {
  if (p.bibtex) return S0(p.bibtex).trim();
  const ty = p.type || 'article'; if (ty === 'progress') return '';
  const co = S0(p.authors).replace(/^\s*with\s+/i, '').split(/\s*,\s*|\s+and\s+/).filter(Boolean);
  const au = arr(p.bibauthors).length ? arr(p.bibauthors) : [S.bibname || S.name, ...co].filter(Boolean);
  const last = deacc(S0(au[0]).trim().split(/\s+/).pop()).replace(/[^A-Za-z]/g, '') || 'ref';
  const w1 = deacc(S0(p.title).split(/\s+/).find(w => w.length > 3) || '').replace(/[^A-Za-z]/g, '').toLowerCase();
  const ax = Object.entries(p.links || {}).find(([k, u]) => /arxiv\.org\/abs\//.test(S0(u)));
  const doi = Object.values(p.links || {}).map(S0).find(u => /doi\.org\//.test(u));
  const kind = ty === 'thesis' ? (/phd|doutorado/i.test(p.venue) ? 'phdthesis' : 'mastersthesis') : ty === 'preprint' ? 'misc' : 'article';
  const f = [['author', au.join(' and ')], ['title', `{${S0(p.title)}}`], [kind === 'article' ? 'journal' : kind === 'misc' ? 'howpublished' : 'school', kind === 'misc' && ax ? 'arXiv preprint' : S0(p.venue).replace(/^(PhD|MSc) thesis,\s*/i, '')], ['year', S0(p.year)], ['note', S0(p.status)], ['doi', doi ? doi.replace(/^.*doi\.org\//, '') : ''], ['eprint', ax ? S0(ax[1]).replace(/^.*abs\//, '') : ''], ['archivePrefix', ax ? 'arXiv' : '']].filter(([, v]) => v);
  return `@${kind}{${last}${S0(p.year)}${w1},\n${f.map(([k, v]) => `  ${k} = {${v}}`).join(',\n')}\n}`;
}
function bindBib(id, bib) {
  const bt = $(id), box = $(id + 'p'); if (!bt || !box) return;
  box.querySelector('pre').textContent = bib;
  const st = box.querySelector('.bst');
  bt.addEventListener('click', async () => {
    const open = box.hidden; box.hidden = !open; bt.setAttribute('aria-expanded', String(open)); st.textContent = '';
    if (!open) return;
    try { await navigator.clipboard.writeText(bib); st.textContent = T.copied; } catch (e) { st.textContent = T.copyfail; }
  });
}

/* ---------- blocks ---------- */
const after = [];            // functions to run once the HTML is on the page
let uid = 0;
const head = b => b.title ? `<h3 class="bt">${inl(b.title)}</h3>` : '';
const B = {
  profile: b => {
    const btns = arr(b.buttons).map(x => `<a class="btn${x.style === 'primary' ? ' p' : x.style === 'accent' ? ' a' : ''}" href="${url(x.url)}">${esc(x.label)}</a>`).join('');
    const side = b.aside ? render(b.aside) : '';
    return `<div class="prof${side ? '' : ' solo'}"><div>${b.photo ? `<img class="ph" src="${url(b.photo)}" alt="${esc(b.name || S.name)}">` : ''}<h1>${esc(b.name || S.name)}</h1>${b.subtitle ? `<p class="sub">${inl(b.subtitle).replace(/\n/g, '<br>')}</p>` : ''}<div class="md">${md(b.text)}</div>${btns ? `<div class="btns">${btns}</div>` : ''}${b.formula ? `<div class="pf"><div class="eq">${esc(`$$${S0(b.formula)}$$`)}</div>${b.formula_note ? `<p class="mute">${inl(b.formula_note)}</p>` : ''}</div>` : ''}</div>${side}</div>`;
  },
  text: b => `${head(b)}<div class="md">${md(b.text)}</div>`,
  cards: b => arr(b.items).length ? `${head(b)}<div class="cards">${arr(b.items).map(c => `<div class="card${c.accent === false ? '' : ' acc'}">${c.title ? `<h3>${inl(c.title)}</h3>` : ''}<div class="md">${md(c.text)}</div>${c.links ? `<p class="foot-l">${arr(c.links).map(l => `<a href="${url(l.url)}">${esc(l.label)}</a>`).join(' · ')}</p>` : ''}</div>`).join('')}</div>` : '',
  callout: b => `<div class="call"><div>${b.title ? `<h3>${inl(b.title)}</h3>` : ''}<div class="md">${md(b.text)}</div></div>${b.button ? `<a class="btn a" href="${url(b.button.url)}">${esc(b.button.label)}</a>` : ''}</div>`,
  image: b => b.src ? `<figure class="ban" style="margin:0"><img src="${url(b.src)}" alt="${esc(b.alt)}" style="height:${parseInt(b.height) || 320}px">${b.caption || b.credit ? `<figcaption>${inl(b.caption)}${b.credit ? `<small>${inl(b.credit)}</small>` : ''}</figcaption>` : ''}</figure>` : '',
  publications: b => {
    const P = arr(D[b.from || 'publications']); if (!P.length) return '';
    const G = arr(b.groups).length ? b.groups : [{type:'article', title:'Publications'}, {type:'preprint', title:'Preprints'}, {type:'thesis', title:'Theses'}, {type:'progress', title:'Work in progress'}];
    const item = p => { const bib = b.bibtex === false ? '' : bibtex(p), bid = bib ? 'bx' + (++uid) : '';
      if (bib) after.push(() => bindBib(bid, bib));
      const chips = (p.links ? Object.entries(p.links).map(([k, u]) => `<a class="chip" href="${url(u)}">${esc(k)}</a>`).join('') : '') + (bib ? `<button type="button" class="chip" id="${bid}" aria-expanded="false">${esc(T.bibtex)}</button>` : '');
      return `<li><div class="yr">${esc(p.year)}</div><div><div class="ti">${inl(p.title)}</div><div class="me">${[p.authors, p.venue].filter(Boolean).map(inl).join(' · ')}${p.status ? ` <span class="tag">${esc(p.status)}</span>` : ''}</div>${chips ? `<div class="chips">${chips}</div>` : ''}${bib ? `<div class="bib" id="${bid}p" hidden><pre></pre><span class="bst" role="status"></span></div>` : ''}</div></li>`; };
    return head(b) + G.map(g => { const L = P.filter(p => (p.type || 'article') === g.type).sort((x, y) => S0(y.year).localeCompare(S0(x.year)));
      return L.length ? `${g.title ? `<h3 class="grp">${esc(g.title)}</h3>` : ''}<ol class="list">${L.map(item).join('')}</ol>` : ''; }).join('');
  },
  talks: b => {
    const L = arr(D[b.from || 'talks']).slice().sort((x, y) => (S0(y.date) || '9999').localeCompare(S0(x.date) || '9999'));   // talks without a date go first if (!L.length) return '';
    const n = new Date(), today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
    const L2 = b.limit ? L.slice(0, b.limit) : L;
    return `${head(b)}<ol class="list">${L2.map(k => { const d = S0(k.date), up = d.length >= 10 ? d > today : d.length === 4 && +d > n.getFullYear();
      const ch = [k.slides && [T.slides, k.slides], k.video && [T.video, k.video]].filter(Boolean);
      return `<li><div class="yr">${esc(d.slice(0, 4))}</div><div><div class="ti">${inl(k.title)}</div><div class="me">${[k.event, k.place].filter(Boolean).map(inl).join(', ')}${up ? ` <span class="tag">${esc(T.upcoming)}</span>` : ''}</div>${ch.length ? `<div class="chips">${ch.map(([a, u]) => `<a class="chip" href="${url(u)}">${esc(a)}</a>`).join('')}</div>` : ''}</div></li>`; }).join('')}</ol>`;
  },
  teaching: b => {
    const L = arr(D[b.from || 'teaching']); if (!L.length) return '';
    const Y = []; L.forEach(s => { const sem = S0(s.semester), y = sem.slice(0, 4); let g = Y.find(x => x.y === y); if (!g) Y.push(g = {y, s: []}); g.s.push([sem.slice(5), arr(s.courses)]); });
    Y.sort((a, b2) => b2.y.localeCompare(a.y));
    const now = S0(b.current || Y[0]?.y), h = Math.ceil(Y.length / 2);
    const yb = g => `<div class="yrb${g.y === now.slice(0, 4) ? ' now' : ''}"><b>${esc(g.y)}</b><div>${g.s.map(([n, c]) => `<div class="sm"><span>${n ? '.' + esc(n) : ''}</span><div>${c.map(inl).join('<br>')}</div></div>`).join('')}</div></div>`;
    return `${head(b)}<div class="tl"><div>${Y.slice(0, h).map(yb).join('')}</div><div>${Y.slice(h).map(yb).join('')}</div></div>`;
  },
  students: b => {
    const d = D[b.from || 'students'] || {}; const cu = arr(d.current), fo = arr(d.former); if (!cu.length && !fo.length) return '';
    const li = s => `<li><b>${esc(s.name)}</b><small>${inl(s.info)}</small></li>`;
    return `${head(b)}<div class="st">${cu.length ? `<div><h3>${esc(T.current)}</h3><ul>${cu.map(li).join('')}</ul></div>` : ''}${fo.length ? `<div><h3>${esc(T.former)}</h3><ul>${fo.map(li).join('')}</ul></div>` : ''}</div>`;
  },
  links: b => {
    const G = arr(b.groups || (D[b.from || 'links'] || {}).groups); if (!G.length) return '';
    return `${head(b)}<div class="lgs">${G.map(g => `<div>${g.title ? `<h3 class="bt">${inl(g.title)}</h3>` : ''}<ul class="lk">${arr(g.items).map(x => `<li><b><a href="${url(x.url)}">${esc(x.name)}</a></b><span>${inl(x.text)}</span></li>`).join('')}</ul></div>`).join('')}</div>`;
  },
  bruhat: b => {
    const n = Math.min(Math.max(parseInt(b.n) || 4, 2), 4), id = 'br' + (++uid);
    after.push(() => bruhat(id, n, S0(b.start || (n === 4 ? '3412' : '231')), b));
    return `<div class="panel"><div class="fig"><svg id="${id}" role="img" aria-label="Bruhat order on S${n}"></svg></div><div class="cap"><span>${inl(b.caption || `${T.bruhat} $S_${n}$ · ${T.tap}`)}</span><span id="${id}r"></span></div></div>`;
  },
  lehmer: b => {
    const id = 'lh' + (++uid), ex = arr(b.examples || ['41532', '3412', '2143', '654321']);
    after.push(() => lehmer(id, S0(b.start || ex[0])));
    return `${head(b)}<div class="md">${md(b.text)}</div><div class="lc"><label for="${id}i">w =</label><input id="${id}i" inputmode="numeric" maxlength="9" autocomplete="off">${ex.map(e => `<button type="button" data-w="${esc(e)}">${esc(e)}</button>`).join('')}</div><p class="warn" id="${id}e"></p><div class="dg" id="${id}d"></div><p id="${id}r" style="margin-top:14px"></p>`;
  },
  columns: b => { const L = arr(b.blocks).map(render).filter(Boolean); if (!L.length) return ''; const w = arr(b.widths).map(x => parseFloat(x) || 1);
    return `${head(b)}<div class="cols" style="grid-template-columns:${L.map((_, i) => `minmax(0,${w[i] || 1}fr)`).join(' ')}">${L.map(h => `<div>${h}</div>`).join('')}</div>`; },   // blocks side by side
  html: b => S0(b.html)   // your own HTML, used as is
};
const render = b => { if (!b || b.hide) return ''; const f = B[b.type]; if (!f) return `<p class="warn">Unknown block type: ${esc(b.type)}</p>`; try { return f(b) || ''; } catch (e) { console.error(e); return `<p class="warn">Block "${esc(b.type)}" could not be shown.</p>`; } };

/* ---------- widgets ---------- */
const draws = [];
function bruhat(id, n, start, b) {
  const s = $(id), rd = $(id + 'r'); if (!s) return;
  const Sn = perms([...Array(n)].map((_, i) => i + 1)), key = w => w.join(''), top = n * (n - 1) / 2;
  const rk = [...Array(top + 1)].map(() => []); Sn.forEach(w => rk[len(w)].push(w)); rk.forEach(r => r.sort((a, c) => key(a) < key(c) ? -1 : 1));
  /* S4: order of the elements in each row */
  const ORD4 = [['1234'], ['1243', '1324', '2134'], ['1423', '1342', '2143', '3124', '2314'], ['4123', '1432', '2413', '3142', '3214', '2341'], ['4132', '4213', '3412', '2431', '3241'], ['4312', '4231', '3421'], ['4321']];
  if (n === 4) rk.forEach((r, k) => r.sort((a, c) => ORD4[k].indexOf(key(a)) - ORD4[k].indexOf(key(c))));
  const E = []; Sn.forEach(w => { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const v = w.slice(); [v[i], v[j]] = [v[j], v[i]]; if (len(v) === len(w) + 1) E.push([w, v]); } });
  let sel = start.split('').map(Number); if (!Sn.some(w => key(w) === key(sel))) sel = Sn[Sn.length - 1];
  s.style.color = 'var(--ink)';
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
    const ff = getComputedStyle(document.body).fontFamily.replace(/"/g, "'");
    const cs = getComputedStyle(s), ink = cs.color, bg = getComputedStyle(s.closest('.panel')).backgroundColor, ln = getComputedStyle(rd.parentNode).borderTopColor, acc = getComputedStyle(R0).getPropertyValue('--acc').trim() || '#e8632b';
    const inI = w => leq(w, sel), fs = W < 420 ? 12 : 13.5, bw = (W < 420 ? 9 : 11) * n + 2, bh = fs + 12;
    /* same horizontal gap on every rank, rows centred: the order keeps its symmetric diamond shape */
    const py = 18, mx = Math.max(...rk.map(r => r.length)), gap = Math.min((W - bw - 12) / Math.max(mx - 1, 1), bw * 2.2), pos = {};
    rk.forEach((r, k) => r.forEach((w, i) => { pos[key(w)] = [W / 2 + (i - (r.length - 1) / 2) * gap, H - py - bh / 2 - (H - 2 * py - bh) * k / top]; }));
    const mu = getComputedStyle(rd).color;   // muted text colour, for elements outside the interval
    const ed = ([a, c], on) => { const [x1, y1] = pos[key(a)], [x2, y2] = pos[key(c)]; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? ink : mu}" stroke-opacity="${on ? 1 : .55}" stroke-width="${on ? 2 : 1.2}"/>`; };
    let o = E.filter(e => !inI(e[1])).map(e => ed(e, false)).join('') + E.filter(e => inI(e[1])).map(e => ed(e, true)).join('');
    Sn.forEach(w => { const k = key(w), [x, y] = pos[k], on = inI(w), me = k === key(sel); o += `<g data-k="${k}" style="cursor:pointer"><rect x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="${me ? acc : on ? ink : bg}" stroke="${me ? acc : on ? ink : mu}" stroke-width="${on || me ? 1 : 1.2}"/><text x="${x}" y="${y + fs * .36}" text-anchor="middle" font-family="${ff}" font-size="${fs}" font-weight="500" fill="${me ? '#fff' : on ? bg : ink}">${k}</text></g>`; });
    s.innerHTML = o;
    const parts = [`\\ell(${key(sel)})=${len(sel)}`, `\\operatorname{code}=(${code(sel).join(',')})`, `\\#[e,w]=${Sn.filter(inI).length}`];
    if (b.vexillary !== false && n === 4) parts.push(`\\text{${has2143(sel) ? T.notvex : T.vex}}`);
    tex(rd, parts.join(',\\ '));
  };
  s.addEventListener('click', e => { const g = e.target.closest('g[data-k]'); if (!g) return; sel = g.dataset.k.split('').map(Number); draw(); });
  const ro = new ResizeObserver(draw); ro.observe(s); draws.push(draw);
}
function lehmer(id, start) {
  const pw = $(id + 'i'), dg = $(id + 'd'), er = $(id + 'e'), lr = $(id + 'r'); if (!pw) return;
  const go = () => {
    const t = pw.value.replace(/\D/g, ''), w = t.split('').map(Number), n = w.length;
    if (!(n > 0 && w.every(x => x >= 1 && x <= n) && new Set(w).size === n)) { er.textContent = n ? T.permuse.replace('N', n) : T.permhelp; return; }
    er.textContent = ''; const c = code(w);
    dg.innerHTML = w.map((x, i) => `<div class="row"><span>${i + 1}</span><div class="c">${Array.from({length: n - 1 - i}, (_, k) => `<i class="${k < c[i] ? 'f' : ''}"></i>`).join('')}</div><em>${c[i]}</em></div>`).join('');
    tex(lr, `w=${t},\\quad \\operatorname{code}(w)=(${c.join(',')}),\\quad \\ell(w)=${len(w)}`);
  };
  pw.value = start; pw.addEventListener('input', go);
  pw.parentNode.querySelectorAll('button[data-w]').forEach(x => x.addEventListener('click', () => { pw.value = x.dataset.w; go(); }));
  go();
}

/* ---------- build (again on every language change) ---------- */
let pages = [];
function build() {
R0.lang = lang === 'pt' ? 'pt-BR' : lang || S0(S.lang) || 'en';
document.title = S.title || S.name || document.title;
if (S.description) document.querySelector('meta[name=description]').content = S.description;
if (S.favicon) document.querySelector('link[rel=icon]').href = S.favicon;
const HL = S.header_logo || {};
if (HL.src) { const a = $('logo'); a.classList.toggle('two', !!HL.src_dark);
  a.innerHTML = `<img class="hl l" src="${url(HL.src)}" alt="${esc(HL.alt || '')}">${HL.src_dark ? `<img class="hl d" src="${url(HL.src_dark)}" alt="${esc(HL.alt || '')}">` : ''}${HL.show_name === false ? '' : '<span id="brandname"></span>'}`; }
if ($('brandname')) $('brandname').textContent = S.name || '';
$('tb').setAttribute('aria-label', T.theme);
const lb = $('lb');
if (lb) { lb.hidden = LANGS.length < 2; const nx = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]; lb.textContent = LNAME[nx] || S0(nx).toUpperCase(); lb.setAttribute('aria-label', T.other); lb.title = T.other; }
after.length = 0; draws.length = 0;
pages = arr(S.pages).filter(p => !p.hide).map(p => ({...p, html: arr(p.blocks).map(b => { const h = render(b); return h ? `<div class="blk">${h}</div>` : ''; }).join('')})).filter(p => p.html);
if (!pages.length) { $('main').innerHTML = '<p class="wrap err">No pages to show. Check the pages list in data/site.yml.</p>'; return; }
$('main').innerHTML = pages.map(p => `<section class="v" id="v-${esc(p.id)}"><div class="wrap">${p.heading === false || p === pages[0] ? '' : `<h2>${esc(p.heading || p.title)}</h2>`}${p.html}</div></section>`).join('');
$('nav').innerHTML = pages.length > 1 ? pages.map(p => `<a href="#${esc(p.id)}">${esc(p.title)}</a>`).join('') : '';
$('logo').href = '#' + pages[0].id;

/* footer */
const F = S.footer || {};
const col1 = [`<p><b>${esc(T.contact)}</b></p>`, S.email && `<p><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></p>`, ...arr(F.lines).map(l => `<p>${inl(l)}</p>`)].filter(Boolean).join('');
$('foot').innerHTML = `<div class="wrap"><div>${col1}</div>${F.address ? `<div><p>${inl(F.address).replace(/\n/g, '<br>')}</p></div>` : ''}${arr(F.links).length ? `<div>${arr(F.links).map(l => `<p><a href="${url(l.url)}">${esc(l.label)}</a></p>`).join('')}</div>` : ''}${F.logo?.src ? `<div><a href="${url(F.logo.url || '#')}"><img class="lg" src="${url(F.logo.src)}" alt="${esc(F.logo.alt)}"></a></div>` : ''}${F.disclaimer ? `<p class="disc">${inl(F.disclaimer)}</p>` : ''}</div>`;

if (window.renderMathInElement) renderMathInElement(document.body, {delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}], throwOnError: false});
after.forEach(f => { try { f(); } catch (e) { console.error(e); } });
}
build();
$('lb')?.addEventListener('click', () => { const nx = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]; try { localStorage.setItem('site-lang', nx); } catch (e) {} apply(nx); build(); route(); mark(); });

const route = () => { if (!pages.length) return; const h = location.hash.slice(1), v = pages.some(p => p.id === h) ? h : pages[0].id;
  pages.forEach(p => $('v-' + p.id).classList.toggle('show', p.id === v));
  $('nav').querySelectorAll('a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + v));
  if (h) scrollTo(0, 0); draws.forEach(d => d()); };
addEventListener('hashchange', route);

/* theme */
const tb = $('tb'), mq = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => R0.dataset.theme ? R0.dataset.theme === 'dark' : mq.matches;
const mark = () => { document.body.classList.toggle('dk', isDark()); draws.forEach(d => d()); };
try { const t = localStorage.getItem('site-theme'); if (t) R0.dataset.theme = t; } catch (e) {}
tb.addEventListener('click', () => { const t = isDark() ? 'light' : 'dark'; R0.dataset.theme = t; try { localStorage.setItem('site-theme', t); } catch (e) {} mark(); });
new MutationObserver(mark).observe(R0, {attributes: true, attributeFilter: ['data-theme']});
mq.addEventListener?.('change', mark);
mark(); route();
})();
