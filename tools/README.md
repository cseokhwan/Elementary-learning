# 도구

사이트(`public`)에는 들어가지 않는, 고치고 확인할 때 쓰는 것들이에요.

## 버전 도장: `node tools/stamp.mjs`

`public`의 html, js, css를 고친 뒤 커밋하기 전에 한 번 돌려요. 새로 올리는 동안 옛 파일과 새 파일이 섞이면 사이트가 알아채고 다시 열어요. 잊어도 사이트는 열리지만 섞인 것을 알아채지 못해요.

## 시험: `tools/test/run.sh`

모든 화면과 기능을 실제 브라우저로 눌러 봐요. `tools/test/run.sh term step`처럼 고른 것만 돌릴 수도 있어요. 결과와 그림은 `tools/test/out`에 남아요.

| 이름 | 보는 것 |
| --- | --- |
| screens | 모든 화면의 넘침, 작은 단추, 작은 글자 |
| term, sums | 학기에 맞는 셈, 하루에 같은 셈이 두 번 안 나오기 |
| study, chk30, n30, fit30 | 날마다 바뀌는 문제와 30일치 |
| paper | 종이 학습지 |
| safe, diary, think, dy | 그림일기, 파일로 저장하고 불러오기 |
| mix, keep, inst | 섞인 파일, 인터넷 없이 쓰기, 설치 |
| hear, talk, dictsnd | 문제 듣기와 받아쓰기 소리 |
| step, prep, cal, up, bs, ag, trace, head | 습관, 예비초, 달력, 새 학년, 스티커북, 다시 풀기, 따라 쓰기, 위쪽 메뉴 |
| fam, move | 아이 여럿, 기기 연결과 기록 옮기기 |

`old5.js`는 견본 기록을 넣고 다섯 화면을 찍어요. `node tools/test/old5.js 390 이름 1`

## 녹음: `tools/voice`

1. `tools/voice/setup.sh`로 목소리와 받아 적는 모델을 받아요(처음 한 번).
2. 사이트를 8123번에 띄우고 `node tools/voice/list.js`를 돌리면 녹음이 없는 말을 찾아 적어요.
3. `cd tools/voice && work/v/bin/python record.py`가 녹음하고, 두 모델이 바르게 알아듣는지 확인한 뒤 `public/sounds/d`에 넣어요. ‘들어 보세요’라고 나온 말은 사람이 직접 들어 봐요.

다시 녹음하려면 `work/wav`에서 그 파일을 지우고 `work/need.json`에 `{"파일이름": "말"}`로 적어 3번을 돌려요. 받아쓰기 낱말(`public/sounds/학년-번호.mp3`)은 이 목록에 들어가지 않아요.

## 설명서: `node tools/guide.js`

화면이 바뀌면 `public/guide`의 PDF 두 개를 새 화면으로 다시 만들어요.
