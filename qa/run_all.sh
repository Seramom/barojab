#!/usr/bin/env bash
# 조나단 정기 점검: 실제 화면을 눌러 보는 기능 테스트 (PC·안드로이드·아이폰·카카오톡 인앱 화면)
# 사용: bash qa/run_all.sh   → 마지막 줄에 RESULT: PASS 또는 RESULT: FAIL
cd "$(dirname "$0")"
export QA_OUT=$(mktemp -d)
python3 - <<'PY'
import os, numpy as np
from PIL import Image
o = os.environ['QA_OUT']
Image.fromarray((np.random.rand(3024, 4032, 3) * 255).astype('uint8')).save(o + '/big.jpg', quality=92)
Image.new('RGB', (1200, 800), (90, 140, 200)).save(o + '/shop.png')
PY
fail=0
for t in block_test signup_test jobs_test home_test pwa_test kakao_test flow_test foreign_test i18n_test admin_test permit_test; do
  echo "=== $t"
  timeout 900 python3 -W ignore $t.py 2>&1 | tail -12 | tee "$QA_OUT/$t.log"
  grep -q "ALL PASS" "$QA_OUT/$t.log" || fail=1
done
echo "스크린샷: $QA_OUT"
[ $fail = 0 ] && echo "RESULT: PASS" || echo "RESULT: FAIL"
