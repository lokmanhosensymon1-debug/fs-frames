#!/bin/sh
# One-time download of Noto Sans Bengali (SIL OFL 1.1 – free, open source) into this folder.
# After this, the site is fully self-hosted. Run from the project root:  sh fonts/get-bengali-font.sh
set -e
cd "$(dirname "$0")"
URL="https://github.com/notofonts/bengali/raw/main/fonts/NotoSansBengali/googlefonts/variable-ttf/NotoSansBengali%5Bwdth%2Cwght%5D.ttf"
curl -L -f -o NotoSansBengali-Variable.ttf "$URL"
# optional smaller WOFF2:  pip install fonttools brotli && python3 -m fontTools.ttLib.woff2 compress NotoSansBengali-Variable.ttf
echo "Done: fonts/NotoSansBengali-Variable.ttf"
