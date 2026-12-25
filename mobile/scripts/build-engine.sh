#!/usr/bin/env bash
# Builds Stockfish natively for Android from the same source and lite network
# as the engine the web app uses (Stockfish.js 19.0.2), so both give the same
# scores. Needs ANDROID_NDK_ROOT. The output is not committed.
set -euo pipefail

COMMIT=6ab3d63 # "Publish 19.0.2"
OUT="$(cd "$(dirname "$0")/.." && pwd)/modules/stockfish-engine/android/src/main/jniLibs"
WORK="$(mktemp -d)"

git clone -q https://github.com/nmrugg/stockfish.js "$WORK"
git -C "$WORK" checkout -q "$COMMIT"
export PATH="$ANDROID_NDK_ROOT/toolchains/llvm/prebuilt/linux-x86_64/bin:$PATH"
cd "$WORK/src"
make net LITE_NET=yes

build() { # <make ARCH> <Android ABI> <library name>
  make clean >/dev/null
  make -j"$(nproc)" build ARCH="$1" COMP=ndk LITE_NET=yes >/dev/null
  mkdir -p "$OUT/$2"
  llvm-strip stockfish -o "$OUT/$2/$3"
  ls -l "$OUT/$2/$3"
}

build armv8 arm64-v8a libstockfish.so
build armv8-dotprod arm64-v8a libstockfishdotprod.so
build x86-64-sse41-popcnt x86_64 libstockfish.so # for the emulator tests
