#!/bin/sh
# Builds TwoCmdVoice.app in the given folder: dsh/voice-helper/build.sh <folder>
# The ad-hoc signature is for this Mac only. Sharing the app needs an Apple Developer ID signature and notarization.
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
app="$1/TwoCmdVoice.app"
mkdir -p "$app/Contents/MacOS"
cp "$here/Info.plist" "$app/Contents/Info.plist"
xcrun swiftc -O -swift-version 5 -target "$(uname -m)-apple-macos13.0" "$here/main.swift" "$here/Transcript.swift" -o "$app/Contents/MacOS/TwoCmdVoice"
codesign --force --sign - "$app"
