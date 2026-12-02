#!/bin/zsh
# Double-click to open ZCode with the 2Cmd panel. Keep the Terminal window open while using ZCode.
cd "${0:A:h}" || exit 1 # :A also follows a shortcut to this file
if ! command -v node >/dev/null; then
  echo 'Install Node.js first: https://nodejs.org  请先安装 Node.js。'
  exit 1
fi
exec node --disable-warning=ExperimentalWarning launch.mjs
