#!/usr/bin/env bash
# Builds Stockfish natively from the same source and lite network as the engine
# the web app uses (Stockfish.js 19.0.2), so both give the same scores.
#
#   build-engine.sh               Android libraries (needs ANDROID_NDK_ROOT)
#   build-engine.sh host <file>   a binary for this machine, for checking
set -euo pipefail

COMMIT=6ab3d63 # "Publish 19.0.2"
OUT="$(cd "$(dirname "$0")/.." && pwd)/modules/stockfish-engine/android/src/main/jniLibs"
WORK="$(mktemp -d)"

git clone -q https://github.com/nmrugg/stockfish.js "$WORK"
git -C "$WORK" checkout -q "$COMMIT"
# The fork is made for the browser; its native entry point has a small slip.
sed -i 's/\buci\.loop();/uci->loop();/' "$WORK/src/main.cpp"
cd "$WORK/src"
make net LITE_NET=yes

build() { # <make ARCH> [extra make arguments]
  make clean >/dev/null
  make -j"$(nproc)" build ARCH="$1" LITE_NET=yes "${@:2}" >/dev/null
}

if [ "${1:-}" = host ]; then
  build x86-64-sse41-popcnt
  cp stockfish "$2"
  exit
fi

export PATH="$ANDROID_NDK_ROOT/toolchains/llvm/prebuilt/linux-x86_64/bin:$PATH"
install() { # <make ARCH> <Android ABI> <library name>
  build "$1" COMP=ndk
  mkdir -p "$OUT/$2"
  llvm-strip stockfish -o "$OUT/$2/$3"
  ls -l "$OUT/$2/$3"
}
install armv8 arm64-v8a libstockfish.so
install armv8-dotprod arm64-v8a libstockfishdotprod.so
install x86-64-sse41-popcnt x86_64 libstockfish.so # for the emulator tests
