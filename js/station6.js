// =====================================================
// Station 6: 기차 경주
// - 모든 기차가 맨 왼쪽(출발점)에 겹쳐 서 있다가
// - 빠른 기차부터 시간차를 두고 하나씩 출발 (Seoul → Singapore → … → Melbourne)
// - 각자 천천히 출발 → 달리고 → 천천히 멈춤 (멀리 가는 기차일수록 오래 달림)
// - New York은 출발하지 못하고 제자리
// - 다 멈추면 도시 이름 등장
// =====================================================
{
    const race = document.querySelector('#station-6 .race');

    if (race) {
        // ===== 타이밍 (ms) =====
        const START_DELAY = 500;   // 페이지 들어오고 첫 기차 출발까지
        const STAGGER = 450;       // 기차끼리 출발 시간차
        const RUN_MIN = 1400;      // 가장 가까이 가는 기차의 달리는 시간
        const RUN_MAX = 3200;      // 가장 멀리 가는 기차(Seoul)의 달리는 시간

        const startX = 0;          // 출발점 (기차 줄 너비 %, New York 자리)
        const easeInOut = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

        const trains = [...race.querySelectorAll('.race-train')].map(el => {
            const target = parseFloat(el.style.getPropertyValue('--x'));
            return { el, dist: target - startX };
        });
        const maxDist = Math.max(...trains.map(t => t.dist));

        // 멀리 가는(빠른) 기차부터 출발 순서 정하기
        [...trains].filter(t => t.dist > 0)
            .sort((a, b) => b.dist - a.dist)
            .forEach((t, i) => {
                t.delay = i * STAGGER;
                t.run = RUN_MIN + (RUN_MAX - RUN_MIN) * (t.dist / maxDist);
            });
        const total = Math.max(...trains.map(t => (t.delay || 0) + (t.run || 0)));

        let raf = null, timer = null, sounds = [];

        function place(ms) {   // ms: 첫 출발 후 지난 시간
            trains.forEach(t => {
                const p = t.run ? Math.min(1, Math.max(0, (ms - t.delay) / t.run)) : 0;
                t.el.style.left = (startX + t.dist * easeInOut(p)) + '%';
            });
        }

        function reset() {
            cancelAnimationFrame(raf);
            clearTimeout(timer);
            sounds.forEach(clearTimeout); sounds = [];
            race.classList.remove('done');
            place(0);
        }

        function play() {
            reset();
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
                place(total);
                race.classList.add('done');
                return;
            }
            // 기차마다 출발하는 순간 "슈욱 + 덜컹덜컹" (js/sound.js)
            trains.filter(tr => tr.run).forEach((tr, k) => {
                sounds.push(setTimeout(() => {
                    // 화면에 실제로 이 정거장이 보일 때만 (처음 로딩 때 미리 재생되는 것 막기)
                    const here = !document.body.classList.contains('intro-open')
                        && typeof stations !== 'undefined' && stations[station] === race.closest('.station');
                    if (here) window.sfx?.trainGo(k);
                }, START_DELAY + tr.delay));
            });
            timer = setTimeout(() => {
                const start = performance.now();
                const tick = now => {
                    const ms = now - start;
                    place(ms);
                    if (ms < total) raf = requestAnimationFrame(tick);
                    else race.classList.add('done');
                };
                raf = requestAnimationFrame(tick);
            }, START_DELAY);
        }

        const step = race.closest('.step');
        step.addEventListener('stepenter', play);
        step.addEventListener('stepleave', reset);
        reset();
        if (step.classList.contains('is-active')) play();
    }
}
