#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
THEME_DIR="$ROOT_DIR/themes/FixIt"
THEME_VERSION=0.2.18

HUGO_BIN=$(command -v hugo 2>/dev/null || true)
if [ -z "$HUGO_BIN" ]; then
  printf '%s\n' "Hugo wurde im PATH nicht gefunden. Bitte Hugo Extended installieren und erneut versuchen." >&2
  exit 1
fi

HUGO_VERSION=$($HUGO_BIN version)
case "$HUGO_VERSION" in
  *extended*) ;;
  *)
    printf '%s\n' "Hugo Extended wird benötigt; gefundene Version: $HUGO_VERSION" >&2
    exit 1
    ;;
esac

if [ ! -f "$THEME_DIR/config.toml" ] || [ ! -f "$THEME_DIR/theme.toml" ]; then
  if [ -e "$THEME_DIR" ]; then
    printf '%s\n' "themes/FixIt esiste ma non sembra completo. Rinomina o rimuovi quella cartella e riprova." >&2
    exit 1
  fi
  if ! command -v curl >/dev/null 2>&1 || ! command -v tar >/dev/null 2>&1; then
    printf '%s\n' "Il primo avvio richiede curl e tar per scaricare FixIt $THEME_VERSION." >&2
    exit 1
  fi

  TEMP_DIR=$(mktemp -d)
  trap 'rm -rf "$TEMP_DIR"' EXIT HUP INT TERM
  mkdir -p "$(dirname -- "$THEME_DIR")"
  curl --fail --location --silent --show-error "https://codeload.github.com/hugo-fixit/FixIt/tar.gz/refs/tags/v$THEME_VERSION" |
    tar -xz --strip-components=1 -C "$TEMP_DIR"
  mv "$TEMP_DIR" "$THEME_DIR"
  trap - EXIT HUP INT TERM
fi

cd "$ROOT_DIR"
exec "$HUGO_BIN" "$@"