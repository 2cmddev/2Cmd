#!/usr/bin/env node
// Builds one static page per language from page.html and texts/<lang>.js, plus sitemap.xml and robots.txt,
// and the READMEs: README.md (English) and docs/i18n/README.<tag>.md, with the tool icons in assets/tools/.
// English is the site root, every other language its own folder, so each has its own URL for search engines.
// Run: node site/build.js            (writes the pages)
//      node site/build.js --check    (fails if the written pages are out of date)
const fs = require('fs')
const path = require('path')
const vm = require('vm')

// The custom domain set in the repo's Pages settings (DNS at Cloudflare, DNS only, pointing at GitHub Pages).
const ORIGIN = 'https://2cmd.dev/'
// Same 11 languages as the panel (hooks/band/i18n). The key is the texts file name and the page's data-lang.
const LANGS = {
  en: { dir: '', tag: 'en', og: 'en_US', label: 'English', short: 'EN' },
  zh: { dir: 'zh/', tag: 'zh-CN', og: 'zh_CN', label: '简体中文', short: '简中' },
  'zh-hant': { dir: 'zh-hant/', tag: 'zh-Hant', og: 'zh_TW', label: '繁體中文', short: '繁中' },
  ja: { dir: 'ja/', tag: 'ja', og: 'ja_JP', label: '日本語', short: 'JA' },
  ko: { dir: 'ko/', tag: 'ko', og: 'ko_KR', label: '한국어', short: 'KO' },
  es: { dir: 'es/', tag: 'es', og: 'es_ES', label: 'Español', short: 'ES' },
  pt: { dir: 'pt/', tag: 'pt', og: 'pt_BR', label: 'Português', short: 'PT' },
  de: { dir: 'de/', tag: 'de', og: 'de_DE', label: 'Deutsch', short: 'DE' },
  fr: { dir: 'fr/', tag: 'fr', og: 'fr_FR', label: 'Français', short: 'FR' },
  ru: { dir: 'ru/', tag: 'ru', og: 'ru_RU', label: 'Русский', short: 'RU' },
  vi: { dir: 'vi/', tag: 'vi', og: 'vi_VN', label: 'Tiếng Việt', short: 'VI' },
}
const DEFAULT = 'en'

const here = __dirname
const template = fs.readFileSync(path.join(here, 'page.html'), 'utf8')
const sandbox = { window: {} }
vm.runInNewContext(fs.readFileSync(path.join(here, 'support.js'), 'utf8'), sandbox)
for (const lang of Object.keys(LANGS)) vm.runInNewContext(fs.readFileSync(path.join(here, 'texts', `${lang}.js`), 'utf8'), sandbox)
const T = sandbox.window.T
const SUPPORT = sandbox.window.SUPPORT

const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const url = lang => ORIGIN + LANGS[lang].dir

function render(lang) {
  const L = T[lang], meta = LANGS[lang]
  const missing = Object.keys(T[DEFAULT]).filter(key => !(key in L))
  if (missing.length) throw new Error(`${lang} is missing texts: ${missing.join(', ')}`)
  const seo = [
    `<link rel="canonical" href="${url(lang)}">`,
    ...Object.keys(LANGS).map(code => `<link rel="alternate" hreflang="${LANGS[code].tag}" href="${url(code)}">`),
    `<link rel="alternate" hreflang="x-default" href="${url(DEFAULT)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="2Cmd">`,
    `<meta property="og:url" content="${url(lang)}">`,
    `<meta property="og:locale" content="${meta.og}">`,
    `<meta property="og:title" content="${escape(L.seoTitle)}">`,
    `<meta property="og:description" content="${escape(L.seoDescription)}">`,
    `<meta name="twitter:card" content="summary">`,
    `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: '2Cmd', url: url(lang), inLanguage: meta.tag,
      description: L.seoDescription, applicationCategory: 'DeveloperApplication', operatingSystem: 'macOS, Windows, Linux',
      license: 'https://opensource.org/licenses/MIT', sameAs: 'https://github.com/2cmddev/2Cmd',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    }).replace(/</g, '\\u003c')}</script>`,
  ].join('\n')
  const root = '../'.repeat(meta.dir.split('/').filter(Boolean).length)
  const fields = {
    tag: meta.tag, lang, root, seo,
    title: escape(L.seoTitle), description: escape(L.seoDescription),
    short: meta.short,
    langLinks: Object.keys(LANGS).map(code => `<a href="${root + LANGS[code].dir || './'}" hreflang="${LANGS[code].tag}" lang="${LANGS[code].tag}" data-lang="${code}"${code === lang ? ' aria-current="page"' : ''}>${LANGS[code].label}</a>`).join(''),
    // The root page sends a first visit to the visitor's language: code -> folder, English left out.
    langDirs: JSON.stringify(Object.fromEntries(Object.keys(LANGS).filter(code => code !== DEFAULT).map(code => [code, LANGS[code].dir]))),
  }
  let html = template.replace(/\{\{(\w+)\}\}/g, (all, key) => {
    if (!(key in fields)) throw new Error(`page.html has an unknown field ${all}`)
    return fields[key]
  })
  // Fill every data-t element now, so the words are in the HTML without running the script.
  html = html.replace(/(<(\w+)\b[^>]*\bdata-t="(\w+)"[^>]*>)(<\/\2>)/g, (all, open, tag, key, close) => {
    if (!(key in L)) throw new Error(`no text ${key} for ${lang}`)
    return open + (/\sdata-html\b/.test(open) ? L[key] : escape(L[key])) + close // data-html: our own fixed markup
  })
  // The note goes after the doctype: anything before it puts browsers in quirks mode.
  return html.replace('<!doctype html>\n', '<!doctype html>\n<!-- Built by site/build.js from page.html and texts/. Edit those, then run: node site/build.js -->\n')
}

// README: the tools at the top, each icon as is. One-colour logos get a dark and a light file, picked by GitHub's theme.
const REPO = path.join(here, '..')
const TOP_TOOLS = {
  desktop: [['Claude', 'claude-desktop.svg', 'claude-code'], ['Codex', 'codex.svg', 'codex'], ['ZCode', 'zcode.png', 'zcode'], ['DeepSeek Harness', 'dsh.svg', 'deepseek-harness-dsh'], ['Antigravity', 'antigravity.png', 'antigravity'], ['WorkBuddy', 'workbuddy.png', 'workbuddy']],
  cli: [['Claude Code', 'claude-code.svg', 'claude-code'], ['Codex CLI', 'codex.svg', 'codex'], ['Copilot CLI', 'copilot.png', 'github-copilot-cli'], ['Gemini CLI', 'gemini.svg', 'gemini-cli'], ['OpenCode', 'opencode.svg', 'opencode'], ['Cursor', 'cursor.svg', 'cursor'], ['Kimi Code', 'kimi.png', 'kimi-code']],
}
const MONO = { 'codex.svg': /fill="#FFFFFF"/g, 'cursor.svg': /fill="currentColor"/g } // the logo's own fill, swapped per theme
const tileName = (file, dark) => file.replace(/\.\w+$/, dark ? '-dark.svg' : '.svg')
function tile(file, dark) {
  let data = fs.readFileSync(path.join(here, 'icons', file))
  if (MONO[file]) data = Buffer.from(data.toString().replace(MONO[file], `fill="${dark ? '#f0f6fc' : '#1f2328'}"`))
  const mime = file.endsWith('.svg') ? 'image/svg+xml' : 'image/png'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><image width="64" height="64" href="data:${mime};base64,${data.toString('base64')}"/></svg>\n`
}
const readmeFile = lang => lang === DEFAULT ? 'README.md' : `docs/i18n/README.${LANGS[lang].tag}.md`

function readme(lang) {
  const L = T[lang], R = L.readme, S = L.support
  const up = lang === DEFAULT ? '' : '../../' // README.md sits at the root, the others two folders down
  const img = (file, size) => {
    const tag = `<img src="${up}assets/tools/${tileName(file)}" width="${size}" height="${size}" alt="">`
    return MONO[file] ? `<picture><source media="(prefers-color-scheme: dark)" srcset="${up}assets/tools/${tileName(file, true)}">${tag}</picture>` : tag
  }
  const install = doc => `${up}INSTALL.md${doc ? '#' + doc : ''}`
  const langBar = Object.keys(LANGS).map(code => code === lang ? `<b>${LANGS[code].label}</b>`
    : `<a href="${lang === DEFAULT ? readmeFile(code) : code === DEFAULT ? '../../README.md' : path.basename(readmeFile(code))}">${LANGS[code].label}</a>`).join(' · ')
  const row = (label, tools) => `  <tr>\n    <td align="center"><b>${label}</b></td>\n${tools.map(([name, file, doc]) =>
    `    <td align="center"><a href="${install(doc)}">${img(file, 36)}<br><sub>${name}</sub></a></td>`).join('\n')}\n  </tr>`
  const modes = ['lite', 'full', 'ultra', 'scout'].map(m =>
    `| **${L[m]}**${m === 'full' ? ` (${R.isDefault})` : ''} | \`/2cmd ${m}\` | ${L['tip' + m[0].toUpperCase() + m.slice(1)]} |`)
  const support = SUPPORT.map(r => {
    const name = r.name === 'more' ? `[${S.more}](${install()})<br><sub>${S.moreTip}</sub>` : `[${r.name.replace(/ /g, '&nbsp;')}](${install(r.doc)})`
    const add = S.adds[r.add] || `\`${r.add}\``
    const level = (r.full ? S.full : S.part) + (r.note ? `<br><sub>${S.notes[r.note]}</sub>` : '')
    const kind = r.name === 'more' ? '' : `&nbsp;<sub>${r.kind === 'desktop' ? L.desktopGroup : 'CLI'}</sub>`
    return `| ${r.icons.map(file => img(file, 20)).join(' ')}&nbsp;${name}${kind} | ${add} | ${S.uses[r.use]} | ${level} |`
  })
  const measured = [[L.mCost, '−35%'], [L.mLines, '−62%'], [L.mTokens, '−54%'], [L.mTime, '−48%'], [L.mSafe, '100% vs 96%']]
  return `<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="${up}assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center">${langBar}</p>

<h3 align="center">${R.worksWith}</h3>

<div align="center">
<table>
${row(L.desktopGroup, TOP_TOOLS.desktop)}
${row('CLI', TOP_TOOLS.cli)}
</table>
<sub><a href="${install()}">${S.more} →</a></sub>
</div>

${L.seoDescription}

## ${R.modes}

| ${R.mode} | ${R.command} | ${R.does} |
|---|---|---|
${modes.join('\n')}

\`/2cmd off\` ${R.cmdOff} · \`/2cmd-review\` ${R.cmdReview.replace('{buttons}', `${L.fix} · ${L.commit} · ${L.push}`)} · \`/2cmd-audit\` ${R.cmdAudit}

## ${L.supportTitle}

${L.supportSub}

| ${S.tool} | ${S.add} | ${S.use} | ${S.level} |
|---|---|---|---|
${support.join('\n')}

## ${L.navMeasured}

| ${R.metric} | ${R.vsNone} |
|---|--:|
${measured.map(([k, v]) => `| ${k} | **${v}** |`).join('\n')}

${L.method} [${L.methodLink}](${up}docs/showcase.md)

${R.devNote}

## ${R.creditsTitle}

${L.credits.replace('Ponytail', '[Ponytail](https://github.com/DietrichGebert/ponytail)')} ${R.licenseNote.replace('{LICENSE}', `[LICENSE](${up}LICENSE)`)}

[MIT](${up}LICENSE)
`
}

const files = {}
for (const lang of Object.keys(LANGS)) files[path.relative(here, path.join(REPO, readmeFile(lang)))] = readme(lang)
for (const file of new Set(Object.values(TOP_TOOLS).flat().map(t => t[1]).concat(SUPPORT.flatMap(r => r.icons))))
  for (const dark of MONO[file] ? [false, true] : [false]) files[path.relative(here, path.join(REPO, 'assets/tools', tileName(file, dark)))] = tile(file, dark)
for (const lang of Object.keys(LANGS)) files[`${LANGS[lang].dir}index.html`] = render(lang)
files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.keys(LANGS).map(lang => `  <url>
    <loc>${url(lang)}</loc>
${Object.keys(LANGS).map(code => `    <xhtml:link rel="alternate" hreflang="${LANGS[code].tag}" href="${url(code)}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${url(DEFAULT)}"/>
  </url>`).join('\n')}
</urlset>
`
files['robots.txt'] = `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}sitemap.xml\n`
// The newest version, read by "Check for updates" in 2Cmd's settings (dsh/update.js).
files['api/version.json'] = `${JSON.stringify({ version: require('../package.json').version })}\n`

const check = process.argv.includes('--check')
const stale = []
for (const [name, content] of Object.entries(files)) {
  const file = path.join(here, name)
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
  if (current === content) continue
  if (check) stale.push(name)
  else { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, content) }
}
if (stale.length) { console.error(`Out of date, run node site/build.js: ${stale.join(', ')}`); process.exit(1) }
console.log(check ? 'site pages and READMEs are up to date' : `wrote ${Object.keys(files).length} files`)
