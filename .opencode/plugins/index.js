// OpenCode 2 loads this file automatically from .opencode/plugins/ and does not
// read 2cmd.mjs next to it, so keep the one-line entry here. npm consumers
// never see it: package.json main/exports still point at 2cmd.mjs.
export { default } from './2cmd.mjs'
