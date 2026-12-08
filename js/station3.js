// =====================================================
// Station 3 step 2: 시간대별 승객 수 그래프
// - 표지판이 올라가면 그래프 · 본문이 fade in (CSS)
// - 사람 아이콘이 Station 1 막대처럼 아래 줄부터 한 줄씩 톡톡 쌓임
//   (모든 시간대가 같은 속도로 쌓여서 승객 적은 시간대가 먼저 끝나고, 17시가 마지막)
// =====================================================
{
    const svg = document.querySelector('#station-3 .ridership-svg');

    if (svg) {
        const START_DELAY = 350;   // step 들어오고 쌓이기 시작까지 (fade in과 겹치게)
        const GROW_MS = 1100;      // 맨 위 줄까지 쌓이는 시간

        // 사람 하나 = 머리+몸 묶음(<g>). 그림 좌표에서 발끝 높이로 몇 번째 줄인지 계산
        const BASE = 346.14, ROW = 36.99;
        const people = new Set();
        svg.querySelectorAll('path').forEach(p => {
            const fill = p.getAttribute('fill');
            if (!fill || fill === 'white' || fill === '#252525') return;   // 마스크 · 글자 제외
            people.add(p.parentElement);
        });
        const rows = [];   // rows[줄] = 그 줄의 사람들
        people.forEach(g => {
            g.classList.add('person');
            const b = g.getBBox();
            const r = Math.max(0, Math.round((BASE - (b.y + b.height)) / ROW));
            (rows[r] = rows[r] || []).push(g);
        });
        const maxRows = rows.length;

        const ease = t => (1 - Math.cos(Math.PI * t)) / 2;   // 천천히 → 빠르게 → 천천히
        const lit = (r, on) => (rows[r] || []).forEach(g => g.classList.toggle('on', on));
        let raf = null, timer = null;

        function reset() {
            cancelAnimationFrame(raf);
            clearTimeout(timer);
            rows.forEach((_, r) => lit(r, false));
        }

        function play() {
            reset();
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) return rows.forEach((_, r) => lit(r, true));
            timer = setTimeout(() => {
                const start = performance.now();
                const tick = now => {
                    const p = Math.min(1, (now - start) / GROW_MS);
                    const h = ease(p) * maxRows;                 // 지금까지 쌓인 높이 (모든 시간대 공통)
                    rows.forEach((_, r) => lit(r, h >= r + .5)); // 줄 높이의 절반에 닿으면 켜짐
                    if (p < 1) raf = requestAnimationFrame(tick);
                };
                raf = requestAnimationFrame(tick);
            }, START_DELAY);
        }

        const step = svg.closest('.step');
        step.addEventListener('stepenter', play);
        reset();
        if (step.classList.contains('is-active')) play();
    }
}
