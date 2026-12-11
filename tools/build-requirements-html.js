// Docs/*.md（要件定義書と関連文書）を1つのHTMLにまとめる簡易変換。
// この文書で使っている記法（見出し、表、箇条書き、引用、リンク、太字、コード、Mermaidの図）だけに対応する。
//
// 使い方（リポジトリの一番上のフォルダで実行）:
//   node tools/build-requirements-html.js
// 出力先: Docs/requirements.html
// Markdownを直したら、もう一度実行してHTMLを作り直す。
const fs = require('fs');
const path = require('path');

const docsDir = process.argv[2] || path.join(__dirname, '..', 'Docs');
const outFile = process.argv[3] || path.join(docsDir, 'requirements.html');

const order = ['requirements', 'feature-list', 'use-cases', 'screen-spec', 'non-functional-requirements', 'er-diagram', 'database-design', 'tech-stack'];
const idOf = Object.fromEntries(order.map((n, i) => [n, `doc${i + 1}`]));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s) {
  // コードを退避してからエスケープ
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, href) => {
    const name = decodeURIComponent(href).replace(/\.md$/, '');
    if (idOf[name]) return `<a href="#${idOf[name]}">${text}</a>`;
    return `<a href="${href}">${text}</a>`;
  });
  s = s.replace(/&lt;br\/&gt;/g, '<br>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i])}</code>`);
  return s;
}

function convert(md, docId) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  let h2 = 0;
  const toc = [];
  let title = '';

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const body = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) body.push(lines[i++]);
      i++;
      if (lang === 'mermaid') out.push(`<div class="diagram"><pre class="mermaid">${esc(body.join('\n'))}</pre></div>`);
      else out.push(`<pre><code>${esc(body.join('\n'))}</code></pre>`);
      continue;
    }

    const h = line.match(/^(#{1,4}) (.*)$/);
    if (h) {
      const level = h[1].length;
      const text = h[2];
      if (level === 1) {
        title = text;
        out.push(`<h2 class="doc-title">${inline(text)}</h2>`);
      } else {
        const id = `${docId}-s${++h2}`;
        if (level === 2) toc.push({ id, text });
        out.push(`<h${level + 1} id="${id}">${inline(text)}</h${level + 1}>`);
      }
      i++;
      continue;
    }

    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells);
      out.push('<div class="table-wrap"><table><thead><tr>' + head.map((c) => `<th>${inline(c)}</th>`).join('') +
        '</tr></thead><tbody>' + body.map((r) => '<tr>' + r.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') +
        '</tbody></table></div>');
      continue;
    }

    if (line.startsWith('> ')) {
      const q = [];
      while (i < lines.length && lines[i].startsWith('> ')) q.push(lines[i++].slice(2));
      // 各文書冒頭の「〜の一部です」は、まとめた1ページでは不要なので省く
      if (!q.join('').includes('の一部です')) out.push(`<blockquote>${inline(q.join(' '))}</blockquote>`);
      continue;
    }

    if (/^\s*- /.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*- /.test(lines[i])) items.push(lines[i++].replace(/^\s*- /, ''));
      out.push('<ul>' + items.map((t) => {
        const box = t.match(/^\[( |x)\] (.*)$/);
        if (box) return `<li class="check"><span class="box">${box[1] === 'x' ? '✓' : ''}</span>${inline(box[2])}</li>`;
        return `<li>${inline(t)}</li>`;
      }).join('') + '</ul>');
      continue;
    }

    if (/^\d+\. /.test(line)) {
      // 番号付きの手順。字下げした「- 」の行は、直前の手順の中の箇条書きにする
      const items = [];
      while (i < lines.length && (/^\d+\. /.test(lines[i]) || (items.length && /^\s+- /.test(lines[i])))) {
        const current = lines[i++];
        if (/^\d+\. /.test(current)) items.push({ text: current.replace(/^\d+\. /, ''), subs: [] });
        else items[items.length - 1].subs.push(current.replace(/^\s+- /, ''));
      }
      out.push('<ol>' + items.map(({ text, subs }) => `<li>${inline(text)}` +
        (subs.length ? '<ul>' + subs.map((s) => `<li>${inline(s)}</li>`).join('') + '</ul>' : '') +
        '</li>').join('') + '</ol>');
      continue;
    }

    if (line.trim() === '') { i++; continue; }

    const para = [];
    while (i < lines.length && lines[i].trim() !== '' && !/^(#|\||> |```|\s*- |\d+\. )/.test(lines[i])) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(''))}</p>`);
  }
  return { title, toc, html: out.join('\n') };
}

const docs = order.map((name) => {
  const md = fs.readFileSync(path.join(docsDir, `${name}.md`), 'utf8');
  return { id: idOf[name], ...convert(md, idOf[name]) };
});

const nav = docs.map((d) => `<li><a href="#${d.id}">${esc(d.title)}</a>` +
  (d.toc.length ? '<ul>' + d.toc.map((t) => `<li><a href="#${t.id}">${inline(t.text)}</a></li>`).join('') + '</ul>' : '') +
  '</li>').join('');

const sections = docs.map((d) => `<section class="doc" id="${d.id}">\n${d.html}\n</section>`).join('\n');

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>タスク管理アプリ 要件定義書</title>
<style>
  :root { --accent: #1d6fa5; --line: #d9dee5; --muted: #5b6675; --bg: #f5f7fa; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Hiragino Sans", "Yu Gothic UI", "Meiryo", sans-serif; color: #1f2933; background: var(--bg); line-height: 1.75; }
  header.site { background: var(--accent); color: white; padding: 20px 32px; }
  header.site h1 { margin: 0; font-size: 22px; }
  header.site p { margin: 4px 0 0; opacity: .85; font-size: 13px; }
  .layout { display: flex; max-width: 1280px; margin: 0 auto; }
  nav.toc { position: sticky; top: 0; align-self: flex-start; width: 260px; flex-shrink: 0; max-height: 100vh; overflow-y: auto; padding: 24px 16px; font-size: 13px; }
  nav.toc ul { list-style: none; margin: 0; padding: 0; }
  nav.toc > ul > li { margin-bottom: 10px; }
  nav.toc > ul > li > a { font-weight: bold; color: #1f2933; }
  nav.toc ul ul { padding-left: 12px; margin-top: 2px; }
  nav.toc ul ul a { color: var(--muted); }
  nav.toc a { text-decoration: none; display: block; padding: 2px 6px; border-radius: 4px; }
  nav.toc a:hover { background: #e3ebf3; }
  main { flex: 1; min-width: 0; padding: 24px 32px 80px; }
  .doc { background: white; border: 1px solid var(--line); border-radius: 8px; padding: 28px 36px; margin-bottom: 28px; }
  .doc-title { margin: 0 0 16px; font-size: 24px; padding-bottom: 10px; border-bottom: 3px solid var(--accent); }
  h3 { font-size: 18px; margin: 32px 0 10px; padding-left: 10px; border-left: 4px solid var(--accent); }
  h4 { font-size: 15px; margin: 22px 0 8px; }
  h5 { font-size: 14px; margin: 18px 0 6px; }
  a { color: var(--accent); }
  .table-wrap { overflow-x: auto; margin: 12px 0 18px; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th, td { border: 1px solid var(--line); padding: 7px 10px; text-align: left; vertical-align: top; }
  th { background: #eef2f6; white-space: nowrap; }
  tbody tr:nth-child(even) td { background: #fafbfc; }
  blockquote { margin: 12px 0; padding: 8px 14px; border-left: 4px solid var(--line); color: var(--muted); background: #fafbfc; }
  code { background: #eef2f6; padding: 1px 5px; border-radius: 4px; font-size: 90%; }
  pre { background: #f6f8fa; border: 1px solid var(--line); border-radius: 6px; padding: 12px; overflow-x: auto; }
  .diagram { margin: 14px 0 20px; }
  .diagram pre.mermaid { background: white; text-align: center; }
  li.check { list-style: none; margin-left: -20px; }
  .box { display: inline-block; width: 16px; height: 16px; border: 1px solid var(--muted); border-radius: 3px; margin-right: 8px; vertical-align: -2px; font-size: 12px; line-height: 14px; text-align: center; }
  @media (max-width: 900px) { .layout { display: block; } nav.toc { position: static; width: auto; max-height: none; } .doc { padding: 20px; } main { padding: 16px; } }
  @media print { nav.toc, header.site p { display: none; } body { background: white; } .doc { border: none; page-break-after: always; } }
</style>
</head>
<body>
<header class="site">
  <h1>タスク管理アプリ 要件定義書</h1>
  <p>Docs/ 配下の要件定義書と関連文書（${docs.length}件）を1ページにまとめたものです。</p>
</header>
<div class="layout">
  <nav class="toc" aria-label="目次"><ul>${nav}</ul></nav>
  <main>
${sections}
  </main>
</div>
<!-- 図の表示に Mermaid を使う（インターネット接続が必要。オフラインでは図の元になる記述がそのまま表示される） -->
<script type="module">
  import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
  mermaid.initialize({ startOnLoad: true, theme: 'neutral' });
</script>
</body>
</html>
`;

fs.writeFileSync(outFile, html);
console.log('written', outFile, html.length);
