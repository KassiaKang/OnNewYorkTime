// =====================================================
// 시작 화면
// 1) 문 열림 + START 버튼
// 2) START → 문 닫힘 → 바로 배경이 흐려지고 소개 글 + 오른쪽 화살표 등장
// 3) 화살표(또는 →키) → 오른쪽으로 이동하듯 화면이 옆으로 밀리며 창문 화면(Station 1)으로
// 4) Station 1 첫 화면에서 ← 누르면 다시 소개 글 화면으로 (window.introBack)
//
// 화면 상태는 <body class="intro-open"> 하나로 정함
//   intro-open 있음 = 시작 화면 보임 (창문 화면은 오른쪽 밖에 대기)
//   intro-open 없음 = 창문 화면 보임 (시작 화면은 왼쪽 밖에 대기)
// =====================================================
{
    const intro = document.querySelector('#intro');

    if (intro) {
        // ===== 타이밍 (ms) =====
        const CLOSE_MS = 1400;   // 문 닫히는 시간 (styles.css .intro-door transition과 맞춤)
        const WAIT_MS = 100;     // 문 닫히고 배경 흐려지기까지 (거의 바로)
        const PAN_MS = 1300;
        const FADE_MS = 1000;    // 결론 글 · 흐림이 사라지고 문이 열리기까지     // 옆으로 넘어가는 시간 (styles.css "창문 화면으로" 부분과 맞춤)

        let busy = false;
        const station1Step = () => document.querySelector('.station .step.is-active');

        function pan(toWindow) {
            busy = true;
            document.body.classList.add('panning');              // 넘어가는 동안 흐림 + 경계 부드럽게
            document.body.classList.toggle('intro-open', !toWindow);
            setTimeout(() => {
                document.body.classList.remove('panning');
                busy = false;
            }, PAN_MS);
        }

        // START → 문 닫힘 → 소개 글
        intro.querySelector('#start-btn').addEventListener('click', () => {
            if (intro.classList.contains('closing')) return;
            intro.classList.add('closing');
            window.sfx?.doors();   // 띵-동 + 문 닫히는 소리 (js/sound.js)
            setTimeout(() => intro.classList.add('story'), CLOSE_MS + WAIT_MS);
        });

        // 결론 글 → 글 · 흐림 사라지고 → 문 열림 (처음 화면, START 다시)
        function openDoors() {
            busy = true;
            intro.classList.remove('story');                 // 흐림 · 글 · 화살표 사라짐
            setTimeout(() => {
                intro.classList.add('finished');             // 마지막: START 없이 문만 열림 (styles.css)
                intro.classList.remove('ending', 'closing'); // 문 열림
                window.sfx?.doorsOpen();                     // 문 열리는 소리 (js/sound.js)
                window.goToStart?.();                        // 창문 화면은 Station 1로 되돌려 둠
                busy = false;
            }, FADE_MS);
        }

        // Station 8에서 → : 창문 화면 → 시작 화면(문 닫힌 채) + 결론 글 (main.js가 부름)
        window.introEnd = () => {
            if (busy || document.body.classList.contains('intro-open')) return;
            intro.classList.add('ending');
            // window.sfx?.ambientStop(2.5);   // 도착: 객차 소음 서서히 꺼짐
            // 시작 화면을 순간이동으로 오른쪽 밖에 갖다 놓고 → 창문 화면이 왼쪽으로 밀려나며 오른쪽에서 들어옴 (계속 앞으로 가는 방향)
            intro.style.transition = 'none';
            document.body.classList.add('from-right');
            void intro.offsetWidth;
            intro.style.transition = '';
            pan(false);
        };

        // 결론 글에서 ← : 다시 Station 8로
        window.introBackward = () => {
            if (busy || !intro.classList.contains('ending') || !intro.classList.contains('story')) return;
            if (!document.body.classList.contains('intro-open')) return;
            // window.sfx?.ambientStart();     // 다시 Station 8로: 객차 소음 다시
            pan(true);
        };

        // 소개 글 → 창문 화면
        function forward() {
            if (busy || !intro.classList.contains('story') || !document.body.classList.contains('intro-open')) return;
            if (intro.classList.contains('ending')) return openDoors();
            // Station 1을 처음 상태로 되돌리고 바로 재생 (밀려 들어오는 동안 빈 창문 → DELAYED 깜빡임)
            const step = station1Step();
            step?.dispatchEvent(new CustomEvent('stepleave'));
            step?.dispatchEvent(new CustomEvent('stepenter'));
            // window.sfx?.depart();   // (잠깐 뺌)          // 출발 소리 (js/sound.js)
            // window.sfx?.ambientStart(1.6); // 출발 소리가 잦아들 즈음부터 객차 소음이 작게 계속 깔림
            pan(true);
        }

        // 창문 화면 → 소개 글 (main.js가 Station 1 첫 화면에서 ← 누를 때 부름)
        window.introBack = () => {
            if (busy || document.body.classList.contains('intro-open')) return;
            // window.sfx?.ambientStop();
            pan(false);
        };

        window.introForward = forward;   // main.js 스크롤에서 부름
        intro.querySelector('#intro-next').addEventListener('click', forward);
        // 다시 보기: 마지막 화면(문 열림)에서 → 처음 START 화면으로
        intro.querySelector('#intro-replay')?.addEventListener('click', () => {
            if (busy) return;
            document.body.classList.remove('from-right');   // 다음부터는 처음처럼 오른쪽 이동
            intro.classList.remove('finished');             // START 다시 보임
        });
        intro.querySelector('#intro-prev')?.addEventListener('click', () => window.introBackward());
        document.addEventListener('keydown', e => {
            if (!document.body.classList.contains('intro-open')) return;
            if (e.key === 'ArrowRight') forward();
            if (e.key === 'ArrowLeft') window.introBackward();
        });
    }
}
