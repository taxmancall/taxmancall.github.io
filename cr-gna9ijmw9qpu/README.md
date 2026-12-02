# 육아기 근로시간 단축 안내 앱 v1.0

정적 HTML 앱입니다. `index.html`과 `forms/` 폴더만 있으면 됩니다.

## GitHub에 올리기 (주소를 추측하기 어렵게)

저장소 이름을 추측하기 어려운 값으로 만들었습니다. 폴더명 그대로 `cr-gna9ijmw9qpu`를 저장소 이름으로 쓰세요.

```bash
cd cr-gna9ijmw9qpu
git init
git add .
git commit -m "v1.0"
git branch -M main
git remote add origin https://github.com/<계정>/cr-gna9ijmw9qpu.git
git push -u origin main
```

그다음 저장소 Settings > Pages에서 Branch를 `main` / `/ (root)`로 지정합니다.
주소는 `https://<계정>.github.io/cr-gna9ijmw9qpu/` 형태가 됩니다.

- 페이지에 `noindex` 태그를 넣어 검색엔진 노출을 막았습니다.
- 주소를 알면 누구나 볼 수 있으므로, 거래처 개인정보나 실제 작성된 서식은 올리지 마세요.

## 공식 서식 추가

확인서(별지 제102호서식) 등 공식 서식을 내려받으면 `forms/`에 넣고 `index.html`의 버튼 `href`를 `forms/파일명`으로 바꾸면 됩니다.
