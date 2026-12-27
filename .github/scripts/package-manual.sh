#!/usr/bin/env bash
set -euo pipefail

if [[ -z ${ANIKEHAI_CHROMIUM_PUBLIC_KEY:-} ]]; then
    echo "::error::Set ANIKEHAI_CHROMIUM_PUBLIC_KEY in Settings → Secrets and variables → Actions → Variables before packaging manual builds."
    exit 1
fi

version=$(jq -r .version package.json)
for browser in chrome edge firefox; do
    bun run "zip:$browser"
    archive=".output/anikehai-$version-$browser.zip"
    if [[ "$browser" == firefox ]]; then
        check='has("key") | not'
    else
        check='.key == env.ANIKEHAI_CHROMIUM_PUBLIC_KEY'
    fi
    if ! unzip -p "$archive" manifest.json | jq -e "$check" > /dev/null; then
        echo "::error::Unexpected manifest key in $archive. Check the Actions variable and ZIP target."
        exit 1
    fi
done
