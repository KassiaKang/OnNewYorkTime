// =====================================================
// Station 1: 위쪽 LED 전광판에 "DELAYED"가 깜빡이다가 정거장 이름으로 바뀌고,
//            창문 안에서는 랭킹 막대가 아래 줄부터 주르륵 켜지는 애니메이션
// 좌표는 창문 칸 크기(1479 × 738, 틀 이미지 px 기준)로 잡혀 있어서
// 화면 크기에 맞춰 같이 커지고 작아짐
// =====================================================
{
    const svg = document.querySelector('#delay-viz');

    if (svg) {

        // ===== 데이터 (배열 순서 = 화면 왼쪽 → 오른쪽) =====
        // pct = 전체 알림 중 비율(%). 막대 1줄 = 1%
        // 순위(1, 2, 3…)는 pct로 자동 계산 (같은 값이면 같은 순위)
        // 막대에 마우스를 올리면 점들이 모여 퍼센트 숫자가 됨
        const BARS = [
            { label: 'Track / Equipment work',  pct: 12 },
            { label: 'Medical Emergency',       pct: 14 },
            { label: 'Train Failure / Braking', pct: 21 },
            { label: 'Police Activity',         pct: 14 },
            { label: 'Signal problem',          pct: 10 },
        ];

        // ===== 모양 설정 =====
        const CENTER_X = 746;              // 그래프 전체의 가로 중심
        const BAR_COLS = 11;               // 막대 한 줄에 점 몇 개
        const BAR_GAP = 10.5, BAR_R = 4;   // 막대 점 간격 · 크기
        const BAR_SPACING = 225;           // 막대 중심 사이 간격
        const BASE_Y = 628;                // 막대 바닥선 (출처 글 자리 때문에 20 올림, 원래 648)
        const LABEL_Y = 673;               // 라벨 위치 (원래 693)
        const RANK_OFFSET = 28;            // 막대 꼭대기와 순위 숫자 사이 간격
        const RANK_GAP = 6.2, RANK_R = 2.4; // 순위 숫자 점 간격 · 크기

        // ----- 호버 때 퍼센트 숫자용 3×5 도트 글자 ("21%" = 정확히 11칸) -----
        const PCT_FONT = {
            '0': ['111', '101', '101', '101', '111'],
            '1': ['010', '110', '010', '010', '111'],
            '2': ['111', '001', '111', '100', '111'],
            '3': ['111', '001', '111', '001', '111'],
            '4': ['101', '101', '111', '001', '001'],
            '5': ['111', '100', '111', '001', '111'],
            '6': ['111', '100', '111', '101', '111'],
            '7': ['111', '001', '010', '010', '010'],
            '8': ['111', '101', '111', '101', '111'],
            '9': ['111', '101', '111', '001', '111'],
            '%': ['101', '001', '010', '100', '101'],
        };
        function glyphCells(str) {   // 글자 사이 1칸 띄움
            const cells = [];
            [...str].forEach((ch, i) => (PCT_FONT[ch] || []).forEach((row, r) =>
                [...row].forEach((bit, c) => { if (bit === '1') cells.push([i * 4 + c, r]); })));
            return { cells, w: str.length * 4 - 1 };
        }

        // ===== 타이밍 (ms) =====
        const LED_WORD = 'DELAYED';  // 전광판에 깜빡일 글자
        const START_DELAY = 300;  // 들어오고 나서 DELAYED가 켜지기까지
        const BLINKS = 4;         // DELAYED 깜빡이는 횟수
        const BLINK_ON = 450;     // 켜져 있는 시간
        const BLINK_OFF = 220;    // 꺼져 있는 시간
        const GROW_MS = 1300;     // 가장 긴 막대(1위)가 다 쌓이는 시간. 모든 막대가 같은 속도로 쌓여서 짧은 막대가 먼저 끝남

        // ----- 순위 숫자 도트 (피그마 숫자 에셋에서 옮김) -----
        const DIGITS = {
            1: ['010', '110', '010', '010', '010', '010', '010', '010', '111'],
            2: ['01110', '10001', '10001', '00001', '00010', '00100', '01000', '10000', '11111'],
            3: ['01110', '10001', '10001', '00001', '01110', '00001', '00001', '10001', '01110'],
            4: ['00001', '00011', '00101', '01001', '10001', '11111', '00001', '00001', '00001'],
        };
        // 순위 앞에 붙는 # (같은 5×9 도트)
        const HASH = ['00000', '01010', '01010', '11111', '01010', '11111', '01010', '01010', '00000'];
        const RANK_PREFIX = true;   // false로 바꾸면 # 없이 숫자만

        // ----- SVG 도우미 -----
        const NS = 'http://www.w3.org/2000/svg';
        const el = (tag, attrs, text) => {
            const n = document.createElementNS(NS, tag);
            for (const k in attrs) n.setAttribute(k, attrs[k]);
            if (text != null) n.textContent = text;
            return n;
        };

        // ===== 막대 (줄별로 묶어서 아래부터 켬) =====
        const unique = [...new Set(BARS.map(b => b.pct))].sort((a, b) => b - a);
        const bars = el('g', { class: 'dots bars' });
        const hits = el('g', { class: 'hits' });   // 마우스 감지용 투명 영역
        const halos = el('g', { class: 'halos' }); // 막대 뒤 은은한 빛
        const barRows = [];     // barRows[막대][줄] = 그 줄의 점 묶음 (0 = 맨 아래)
        const barExtras = [];   // barExtras[막대] = [순위 숫자, 라벨] (그 막대가 다 쌓이면 등장)

        BARS.forEach((b, i) => {
            const cx = CENTER_X + (i - (BARS.length - 1) / 2) * BAR_SPACING;
            const rows = Math.max(1, b.pct);   // 1줄 = 1%
            const dots = [];
            barRows[i] = [];

            for (let row = 0; row < rows; row++) {
                const rg = el('g', { class: 'row' });
                bars.appendChild(rg);
                barRows[i].push(rg);
                for (let col = 0; col < BAR_COLS; col++) {
                    const x = cx + (col - (BAR_COLS - 1) / 2) * BAR_GAP, y = BASE_Y - row * BAR_GAP;
                    const c = el('circle', { cx: x, cy: y, r: BAR_R });
                    rg.appendChild(c);
                    dots.push({ c, x, y });
                }
            }

            // 순위 숫자 (점) + 라벨
            const top = BASE_Y - (rows - 1) * BAR_GAP;
            const rank = unique.indexOf(b.pct) + 1;

            // 호버용: 퍼센트 숫자 자리마다 가장 가까운 점을 하나씩 배정
            const { cells, w } = glyphCells(b.pct + '%');
            const midY = (top + BASE_Y) / 2;
            const free = dots.slice();
            cells.forEach(([c, r]) => {
                const tx = cx + (c - (w - 1) / 2) * BAR_GAP;
                const ty = midY + (r - 2) * BAR_GAP;
                let best = 0, bestD = Infinity;
                free.forEach((d, j) => {
                    const dd = (d.x - tx) ** 2 + (d.y - ty) ** 2;
                    if (dd < bestD) { bestD = dd; best = j; }
                });
                const d = free.splice(best, 1)[0];
                d.c.style.setProperty('--dx', (tx - d.x).toFixed(1) + 'px');
                d.c.style.setProperty('--dy', (ty - d.y).toFixed(1) + 'px');
                d.c.classList.add('num');
            });
            free.forEach(d => d.c.classList.add('rest'));

            // 막대 뒤 빛
            halos.appendChild(el('rect', {
                class: 'halo',
                x: cx - (BAR_COLS - 1) / 2 * BAR_GAP - 8, y: top - 8,
                width: (BAR_COLS - 1) * BAR_GAP + 16, height: BASE_Y - top + 16, rx: 4,
            }));

            // 마우스 감지 영역 (막대 + 라벨)
            // 순위 숫자 위까지 포함 (숫자에 올려도 퍼센트가 나오게)
            const hitTop = top - RANK_OFFSET - 8 * RANK_GAP - 12;
            const hit = el('rect', {
                x: cx - BAR_SPACING / 2, y: hitTop,
                width: BAR_SPACING, height: LABEL_Y + 20 - hitTop,
            });
            const dotEls = dots.map(d => d.c);
            hit.addEventListener('mouseenter', () => {
                if (barExtras[i][1].classList.contains('shown')) dotEls.forEach(c => c.classList.add('hover'));
            });
            hit.addEventListener('mouseleave', () => dotEls.forEach(c => c.classList.remove('hover')));
            hits.appendChild(hit);
            const digit = DIGITS[rank];
            // # + 숫자를 한 줄로 이어 붙임 (사이 1칸)
            const glyph = digit && (RANK_PREFIX ? HASH.map((row, r) => row + '0' + digit[r]) : digit);
            if (glyph) {
                const rg = el('g', { class: 'rank' });
                const gx = cx - (glyph[0].length - 1) / 2 * RANK_GAP;
                const gy = top - RANK_OFFSET - (glyph.length - 1) * RANK_GAP;
                glyph.forEach((row, r) => [...row].forEach((bit, c) => {
                    if (bit === '1') rg.appendChild(el('circle', { cx: gx + c * RANK_GAP, cy: gy + r * RANK_GAP, r: RANK_R }));
                }));
                svg.appendChild(rg);
                barExtras[i] = [rg];
            } else {
                barExtras[i] = [svg.appendChild(el('text', { class: 'rank', x: cx, y: top - RANK_OFFSET }, (RANK_PREFIX ? '#' : '') + rank))];
            }
            barExtras[i].push(svg.appendChild(el('text', { class: 'label', x: cx, y: LABEL_Y }, b.label)));
        });
        svg.insertBefore(halos, svg.firstChild);   // 맨 뒤
        svg.appendChild(bars);
        svg.appendChild(hits);

        // ===== 애니메이션 =====
        let timers = [];
        const at = (ms, fn) => timers.push(setTimeout(fn, ms));
        const lit = (node, on) => node.classList.toggle('on', on);
        const led = document.querySelector('#station-title');
        const stepEl = svg.closest('.step');
        const stationEl = stepEl.closest('.station');
        const stationTitle = () => stationEl.dataset.title || '';

        const allRows = () => barRows.flat();
        const easeInOut = t => (1 - Math.cos(Math.PI * t)) / 2;   // easy ease (부드러운 sine 곡선)
        let raf = null;

        // 모든 막대가 같은 높이 속도로 동시에 쌓임 → 4위가 먼저 끝나고 1위가 마지막
        // 속도는 easy ease (천천히 출발 → 빨라짐 → 천천히 멈춤)
        function grow() {
            const start = performance.now();
            const maxRows = Math.max(...barRows.map(r => r.length));
            const tick = now => {
                const e = easeInOut(Math.min(1, (now - start) / GROW_MS));
                const h = e * maxRows;   // 지금까지 쌓인 높이 (모든 막대 공통, 소수)
                // 줄 r은 높이가 r + 0.5에 닿을 때 켜짐 → 첫 줄만 먼저 튀어나오지 않고 줄 간격이 고르게 이어짐
                barRows.forEach(rows => rows.forEach((g, r) => lit(g, h >= r + .5)));
                if (e < 1) raf = requestAnimationFrame(tick);
                else {
                    // 다 쌓이면 모든 순위 숫자 · 라벨이 한꺼번에 등장
                    barExtras.flat().forEach(x => x.classList.add('shown'));
                    svg.classList.add('done');
                }
            };
            raf = requestAnimationFrame(tick);
        }

        function reset() {
            timers.forEach(clearTimeout);
            timers = [];
            cancelAnimationFrame(raf);
            svg.classList.remove('done');
            led.classList.remove('off');
            allRows().forEach(g => lit(g, false));
            barExtras.flat().forEach(x => x.classList.remove('shown'));
        }

        function showEnd() {
            stationEl.classList.remove('intro');
            allRows().forEach(g => lit(g, true));
            barExtras.flat().forEach(x => x.classList.add('shown'));
            svg.classList.add('done');
        }

        function play() {
            reset();
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) { showEnd(); return; }

            // 전광판: 꺼짐 → DELAYED 깜빡깜빡 → 정거장 이름
            led.classList.add('off');
            led.textContent = LED_WORD;
            stationEl.classList.add('intro');   // DELAYED 동안 본문 숨김
            let t = START_DELAY;
            for (let i = 0; i < BLINKS; i++) {
                at(t, () => led.classList.remove('off'));
                t += BLINK_ON;
                at(t, () => led.classList.add('off'));
                t += BLINK_OFF;
            }
            at(t, () => {
                led.textContent = stationTitle();
                led.classList.remove('off', 'scroll-in');
                void led.offsetWidth;            // 애니메이션 다시 시작
                led.classList.add('scroll-in');  // 정거장 이름이 아래에서 올라옴
                if (!document.body.classList.contains('intro-open')) window.sfx?.announce(0);   // 안내 방송
                stationEl.classList.remove('intro');   // 본문도 같이 등장
            });

            // 본문이 나오는 순간 막대도 바로 쌓이기 시작 (끝나면 순위 숫자 · 라벨)
            at(t, grow);
        }

        // 이 단계가 화면에 나오면 재생, 떠나면 처음 상태로
        stepEl.addEventListener('stepenter', play);
        stepEl.addEventListener('stepleave', reset);

        reset();
        if (stepEl.classList.contains('is-active')) play();
    }
}
