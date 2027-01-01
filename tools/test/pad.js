/* 숫자판과 낱말 순서 맞추기를 시험에서 대신 풀어 주는 손입니다. playwright의 chromium을 감싸, 모든 화면에 window.solvePad()를 넣어 둡니다.
   답은 앱에서 꺼내지 않고 화면으로만 압니다: 세 번 틀리면 답을 알려 주는 글이 나오므로 그 글을 읽고 숫자를 누릅니다 */
const { chromium } = require('playwright');
const hand = () => {
  window.solvePad = () => {
    const seen = (e) => e && e.offsetParent;
    for (const pad of [...document.querySelectorAll('.pad')].filter(seen)) {
      if (pad.querySelector('.is-right')) continue;
      const boxes = [...pad.querySelectorAll('.pad__box')];
      const box = (n) => boxes.find((b) => b.dataset.name === n);
      const key = (t) => [...pad.querySelectorAll('.pad__keys .btn')].find((b) => b.textContent === t).click();
      const write = (b, t) => { b.click(); while (b.textContent) { key('지우기'); b.click(); } for (const c of t) key(c); };
      const frac = !!box('분모');
      const msg = pad.closest('.play__sheet').querySelector('.say');
      for (let i = 0; i < 4 && !/^답은 /.test(msg.textContent); i += 1) {
        if (frac) { write(box('분자'), '89'); write(box('분모'), '97'); } else write(boxes[0], '9');
        key('확인');
        if (pad.querySelector('.is-right')) break;
      }
      if (pad.querySelector('.is-right')) continue;
      const said = /^답은 (.+?)(예요|이에요)/.exec(msg.textContent)[1];
      const f = /^(?:(\d+)[과와] )?(\d+)분의 (\d+)$/.exec(said);
      if (f) { write(box('자연수'), f[1] ?? ''); write(box('분자'), f[3]); write(box('분모'), f[2]); } else if (frac) { write(box('자연수'), said); write(box('분자'), ''); write(box('분모'), ''); } else said.split(', 나머지 ').forEach((t, i) => write(boxes[i], t));
      key('확인');
    }
    // 영어 낱말 쓰기: 아무 글자나 채우다 보면 쓰는 법을 알려 주므로, 그 글을 읽고 씁니다
    const spell = document.querySelector('#more .spell');
    if (seen(spell) && !spell.querySelector('.is-right')) {
      const say = document.querySelector('#more-msg');
      const free = () => [...spell.querySelectorAll('.spell__keys .btn:not(:disabled):not(.spell__wipe)')];
      for (let i = 0; i < 90 && !/이렇게 써요/.test(say.textContent) && !spell.querySelector('.is-right'); i += 1) free().at(-1).click();
      if (!spell.querySelector('.is-right')) { const word = /이렇게 써요\.\s*([A-Za-z]+)/.exec(say.textContent)[1]; for (let i = [...spell.querySelectorAll('.spell__slot')].filter((x) => x.textContent).length; i < word.length; i += 1) free().find((x) => x.textContent === word[i]).click(); }
    }
    if (document.querySelector('#more')?.dataset.way === 'order' && seen(document.querySelector('#more-choices'))) for (let k = 0; k < 9; k += 1) for (const b of [...document.querySelectorAll('#more-choices .btn:not(:disabled)')]) { b.click(); if (b.disabled) break; }
  };
};
module.exports = {
  chromium: {
    launch: async (...a) => {
      const b = await chromium.launch(...a);
      for (const k of ['newContext', 'newPage']) { const make = b[k].bind(b); b[k] = async (...x) => { const c = await make(...x); await c.addInitScript(hand); return c; }; }
      return b;
    },
  },
};
