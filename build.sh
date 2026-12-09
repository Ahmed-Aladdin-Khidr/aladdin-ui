#!/usr/bin/env bash
# Builds the Pages output: docs page + versioned assets.
set -euo pipefail
rm -rf public_dist && mkdir public_dist
cp -R index.html _headers v1 public_dist/
