// =====================================================
// 인터뷰 말풍선 (동물의 숲 스타일)
// - step이 나오면: 캐릭터가 아래에서 올라오고 → 말풍선이 톡 → 글자가 한 글자씩 타이핑
// - 타이핑 중에는 캐릭터가 통통 움직이고 입(.talk-mouth)이 벌어졌다 닫힘 (말하는 느낌)
// - 타이핑 중에 말풍선/캐릭터를 클릭하면 문장이 바로 다 나옴
// - 다 나오면 오른쪽 아래 ▼ 깜빡임
// 사용법: <div class="step"><div class="talk ..."> ... <p class="talk-text">문장</p> ...</div></div>
// =====================================================
{
    // ===== 타이밍 (ms) =====
    const START = 450;      // step 들어오고 타이핑 시작까지 (캐릭터·말풍선 등장 시간)
    const CHAR_MS = 16;     // 글자 하나 나오는 시간
    const PAUSE_MS = 130;   // , . ? ! 뒤에서 쉬는 시간
    const MOUTH_MS = 95;    // 입 모양 바뀌는 간격 (말하는 동안)
    const MOUTH_OPEN = [1, 1.6, 2.1, 1.35, 1.9];   // 입 벌어지는 정도 (세로 배율) — 이 중에서 골라 씀

    document.querySelectorAll('.talk').forEach(talk => {
        const step = talk.closest('.step');
        const textEl = talk.querySelector('.talk-text');
        const full = textEl.textContent.trim().replace(/\s+/g, ' ');
        const who = (talk.className.match(/talk-(lily|shawn|jake)/) || [])[1];   // 목소리 고르기
        let timer = null, i = 0;

        // 입 움직이기: 말하는 동안 일정 간격으로 벌렸다 오므렸다, 쉼표·마침표에서는 닫음
        const mouth = talk.querySelector('.talk-mouth');
        let mouthTimer = null, last = 0, pause = false;
        function setMouth(v) { if (mouth) mouth.style.transform = `scaleY(${v})`; }
        function mouthStart() {
            clearInterval(mouthTimer);
            mouthTimer = setInterval(() => {
                if (pause) return setMouth(1);
                let k; do { k = Math.floor(Math.random() * MOUTH_OPEN.length); } while (k === last);
                last = k;
                setMouth(MOUTH_OPEN[k]);
            }, MOUTH_MS);
        }
        function mouthStop() { clearInterval(mouthTimer); mouthTimer = null; setMouth(1); }

        // 말풍선 크기가 타이핑하면서 바뀌지 않게: 전체 문장은 투명하게 깔아두고 보이는 글자만 덮어씀
        textEl.textContent = '';
        const shown = document.createElement('span');
        const ghost = document.createElement('span');
        ghost.className = 'talk-ghost';
        ghost.textContent = full;
        textEl.append(shown, ghost);

        function stop() { clearTimeout(timer); timer = null; }

        function render() {
            shown.textContent = full.slice(0, i);
            ghost.textContent = full.slice(i);
        }

        function finish() {
            stop();
            i = full.length;
            render();
            talk.classList.remove('talking');
            talk.classList.add('done');
            mouthStop();
        }

        function type() {
            if (i >= full.length) return finish();
            i++;
            render();
            const ch = full[i - 1];
            window.sfx?.blip(who, ch);   // 동물의 숲 같은 말소리 (js/sound.js)
            pause = /[,.?!]/.test(ch);
            timer = setTimeout(type, pause ? PAUSE_MS : CHAR_MS);
        }

        function play() {
            stop();
            mouthStop();
            i = 0;
            render();
            talk.classList.remove('done', 'talking', 'enter');
            void talk.offsetWidth;          // 등장 애니메이션 다시 시작
            talk.classList.add('enter');
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
            timer = setTimeout(() => { talk.classList.add('talking'); mouthStart(); type(); }, START);
        }

        function reset() {
            stop();
            mouthStop();
            talk.classList.remove('enter', 'talking', 'done');
            i = 0;
            render();
        }

        // 타이핑 중 클릭하면 바로 다 보여주기
        talk.addEventListener('click', () => { if (talk.classList.contains('talking')) finish(); });

        step.addEventListener('stepenter', play);
        step.addEventListener('stepleave', reset);
        // (처음 불러올 때는 재생 안 함 — 그 정거장에 도착해서 stepenter가 오면 그때 말하기 시작)
    });
}
