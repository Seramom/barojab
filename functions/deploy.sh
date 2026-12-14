#!/usr/bin/env bash
# OJOb 서버 함수 배포 (Cloud Shell에서 실행). 비밀값은 Secret Manager에만 두고 코드에는 넣지 않아요.
set -euo pipefail
BRANCH="${1:-main}"
PROJECT=ojob-75ce8
REGION=asia-northeast3
SA=862980916981-compute@developer.gserviceaccount.com
gcloud config set project "$PROJECT" --quiet >/dev/null

echo "▶ 1/4 코드 받는 중 ($BRANCH)"
rm -rf ~/ojob-deploy && git clone -q -b "$BRANCH" --depth 1 https://github.com/Seramom/barojab.git ~/ojob-deploy
cd ~/ojob-deploy/functions

echo "▶ 2/4 주소→좌표 변환(Geocoding) 켜는 중"
gcloud services enable geocoding-backend.googleapis.com apikeys.googleapis.com secretmanager.googleapis.com --quiet
KEYNAME=$(gcloud services api-keys list --filter="displayName=ojob-geocode" --format="value(name)" | head -1)
if [ -z "$KEYNAME" ]; then
  gcloud services api-keys create --display-name=ojob-geocode --api-target=service=geocoding-backend.googleapis.com --quiet >/dev/null 2>&1
  KEYNAME=$(gcloud services api-keys list --filter="displayName=ojob-geocode" --format="value(name)" | head -1)
fi
KEY=$(gcloud services api-keys get-key-string "$KEYNAME" --format="value(keyString)")
if gcloud secrets describe GEO_KEY >/dev/null 2>&1; then
  printf %s "$KEY" | gcloud secrets versions add GEO_KEY --data-file=- >/dev/null
else
  printf %s "$KEY" | gcloud secrets create GEO_KEY --data-file=- --replication-policy=automatic >/dev/null
fi
gcloud secrets add-iam-policy-binding GEO_KEY --member="serviceAccount:$SA" --role=roles/secretmanager.secretAccessor --quiet >/dev/null

RT=$(gcloud functions runtimes list --region="$REGION" --format="value(name)" 2>/dev/null | grep '^nodejs' | sort -V | tail -1)
echo "▶ 3/4 함수 배포 중 (런타임 $RT) — 몇 분 걸려요"
common=(--gen2 --region="$REGION" --runtime="$RT" --source=. --trigger-http --allow-unauthenticated --max-instances=5 --quiet)
for f in myAccount listJobs updateProfile applyJob phoneStatus deleteAccount; do
  gcloud functions deploy "$f" --entry-point="$f" "${common[@]}" >/dev/null && echo "  ✓ $f"
done
gcloud functions deploy employerJobs --entry-point=employerJobs --set-secrets=GEO_KEY=GEO_KEY:latest "${common[@]}" >/dev/null && echo "  ✓ employerJobs"

echo "▶ 4/4 확인"
curl -s -o /dev/null -w "  listJobs %{http_code}\n" "https://$REGION-$PROJECT.cloudfunctions.net/listJobs"
curl -s -o /dev/null -w "  employerJobs(로그인 없이) %{http_code}\n" "https://$REGION-$PROJECT.cloudfunctions.net/employerJobs"
echo "✅ OJOb 배포 완료"
