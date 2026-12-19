#!/usr/bin/env bash

set -euxo pipefail

[ $# -ne 1 ] && echo "Missing release tag" && exit 1

SCRIPTPATH=$(realpath "$(dirname "$0")")/
ROOTPATH=$(realpath "${SCRIPTPATH}../../")/
HEAD_TAG="${1}"

PAGES_DIST_SUBFOLDER="${ROOTPATH}docs"

if [ -f "${ROOTPATH}pnpm-workspace.yaml" ]; then
  OSW_PAGE_VERSION="${HEAD_TAG}" pnpm --dir "${ROOTPATH}" --filter os-window-pages run build
else
  OSW_PAGE_VERSION="${HEAD_TAG}" node "${SCRIPTPATH}scripts/build.js"
fi

rm -rf "${PAGES_DIST_SUBFOLDER}"
cp -r "${SCRIPTPATH}dist" "${PAGES_DIST_SUBFOLDER}"
