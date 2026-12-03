const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const site = path.join(__dirname, '..', 'site')

test('the built site pages match page.html and texts/', () => {
  execFileSync(process.execPath, [path.join(site, 'build.js'), '--check'], { stdio: 'pipe' })
})

// The 11 panel languages: hreflang tag -> page.
const pages = { en: 'index.html', 'zh-CN': 'zh/index.html', 'zh-Hant': 'zh-hant/index.html', ja: 'ja/index.html', ko: 'ko/index.html', es: 'es/index.html', pt: 'pt/index.html', de: 'de/index.html', fr: 'fr/index.html', ru: 'ru/index.html', vi: 'vi/index.html' }

test('every language has the same texts as English', () => {
  const window = {}
  for (const file of fs.readdirSync(path.join(site, 'texts'))) new Function('window', fs.readFileSync(path.join(site, 'texts', file), 'utf8'))(window)
  assert.equal(Object.keys(window.T).length, Object.keys(pages).length)
  const shape = value => value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : Array.isArray(value) ? value.length : typeof value
  for (const [lang, texts] of Object.entries(window.T)) assert.deepEqual(shape(texts), shape(window.T.en), `${lang} differs from en`)
})

test('each language page has its own lang, canonical and links to the others', () => {
  for (const [tag, file] of Object.entries(pages)) {
    const html = fs.readFileSync(path.join(site, file), 'utf8')
    assert.match(html, /^<!doctype html>/, `${file} must start with the doctype`)
    assert.match(html, new RegExp(`<html lang="${tag}"`))
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1)
    for (const other of [...Object.keys(pages), 'x-default']) assert.match(html, new RegExp(`hreflang="${other}"`), `${file} lacks ${other}`)
    assert.doesNotMatch(html, /\{\{\w+\}\}/, `${file} has an unfilled field`)
    assert.doesNotMatch(html, /data-t="\w+"[^>]*><\//, `${file} has an empty text slot`)
    JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  }
})
