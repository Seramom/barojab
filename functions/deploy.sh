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

echo "▶ 2-1 카카오 로그인 준비"
gcloud services enable iamcredentials.googleapis.com --quiet
# 카카오 로그인 토큰을 만들 수 있게 서버 계정에 서명 권한을 줘요
gcloud iam service-accounts add-iam-policy-binding "$SA" --member="serviceAccount:$SA" --role=roles/iam.serviceAccountTokenCreator --quiet >/dev/null
if ! gcloud secrets describe KAKAO_SECRET >/dev/null 2>&1; then
  echo "  카카오 개발자 사이트 > 앱 > 플랫폼 키 > REST API 키 > 클라이언트 시크릿 '코드'를 붙여넣고 Enter (화면엔 안 보여요):"
  read -rs KS; echo
  [ -n "$KS" ] || { echo "  ✗ 비어 있어요. 다시 실행해 주세요."; exit 1; }
  printf %s "$KS" | gcloud secrets create KAKAO_SECRET --data-file=- --replication-policy=automatic >/dev/null
  unset KS
fi
gcloud secrets add-iam-policy-binding KAKAO_SECRET --member="serviceAccount:$SA" --role=roles/secretmanager.secretAccessor --quiet >/dev/null

echo "▶ 2-2 관리자(현황 페이지) 번호"
if ! gcloud secrets describe ADMIN_PHONES >/dev/null 2>&1; then
  echo "  현황 페이지를 볼 관리자 휴대폰 번호를 입력하고 Enter (여러 명이면 쉼표로, 예: 010-1234-5678):"
  read -r AP; echo
  [ -n "$AP" ] || { echo "  ✗ 비어 있어요. 다시 실행해 주세요."; exit 1; }
  printf %s "$AP" | gcloud secrets create ADMIN_PHONES --data-file=- --replication-policy=automatic >/dev/null
  unset AP
fi
gcloud secrets add-iam-policy-binding ADMIN_PHONES --member="serviceAccount:$SA" --role=roles/secretmanager.secretAccessor --quiet >/dev/null

RT=$(gcloud functions runtimes list --region="$REGION" --format="value(name)" 2>/dev/null | grep '^nodejs' | sort -V | tail -1)
echo "▶ 3/4 함수 배포 중 (런타임 $RT) — 몇 분 걸려요"
common=(--gen2 --region="$REGION" --runtime="$RT" --source=. --trigger-http --allow-unauthenticated --max-instances=5 --quiet)
for f in myAccount listJobs updateProfile applyJob phoneStatus deleteAccount kakaoLink track; do
  gcloud functions deploy "$f" --entry-point="$f" "${common[@]}" >/dev/null && echo "  ✓ $f"
done
gcloud functions deploy kakaoLogin --entry-point=kakaoLogin --set-secrets=KAKAO_SECRET=KAKAO_SECRET:latest "${common[@]}" >/dev/null && echo "  ✓ kakaoLogin"
gcloud functions deploy adminStats --entry-point=adminStats --set-secrets=ADMIN_PHONES=ADMIN_PHONES:latest "${common[@]}" >/dev/null && echo "  ✓ adminStats"
gcloud functions deploy employerJobs --entry-point=employerJobs --set-secrets=GEO_KEY=GEO_KEY:latest "${common[@]}" >/dev/null && echo "  ✓ employerJobs"

echo "▶ 4/4 확인"
curl -s -o /dev/null -w "  listJobs %{http_code}\n" "https://$REGION-$PROJECT.cloudfunctions.net/listJobs"
curl -s -o /dev/null -w "  employerJobs(로그인 없이) %{http_code}\n" "https://$REGION-$PROJECT.cloudfunctions.net/employerJobs"
echo "✅ OJOb 배포 완료"
