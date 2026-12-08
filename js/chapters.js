// =====================================================
// 스크롤로 진행되는 장면 (The Race · 전광판 비교) 조종
// - 원래 두 장면은 페이지를 스크롤한 만큼 진행됐음 → 여기서는 window.chapterP.(race|screens) 값(0~1)으로 진행
// - 마우스 휠 · 트랙패드: 굴린 만큼 장면이 앞뒤로 진행 (원래 스크롤 방식. 끝까지 가면 그다음 스크롤로 다음/이전 정거장)
// - 화살표 · ←→ 키: 다음 '멈춤 지점'까지 자동 재생 (스크롤보다 빠르게 볼 수 있음. 마지막 지점이면 다음 정거장)
// main.js의 next() / prev() / 휠이 여기를 먼저 물어봄
// =====================================================
window.chapterP = { race: 0, screens: 0 };
window.chapterT = { race: 0, screens: 0 };   // 가고 있는 목표 지점 (시작 글을 넘기자마자 올리는 데 씀)
{
    // The Race 진행도 ↔ 장면 시간(초): p = .02 + t/74 × .96
    const R = t => 0.02 + t / 74 * 0.96;   // chapter-race.js의 target 식과 같아야 함
    const CH = {
        // stops: 화살표로 넘길 때 멈추는 곳 (0 = 시작 글, 1 = 끝)
        // end: 화면이 끝난 것처럼 보이는 지점 (그 뒤는 거의 변화 없음 → 여기서 바로 다음 정거장으로)
        race:    { stops: [0, R(18), R(30.4), R(43.5), R(56.3), R(72.8)], end: R(72.8), segSec: 4,   wheelScreens: 16 },
        screens: { stops: [0, 0.25, 0.50, 0.765, 0.95],                   end: 0.95,     segSec: 3,   wheelScreens: 16 },
    };
    const clamp = v => Math.max(0, Math.min(1, v));
    let anim = null, lastScrub = 0, target = null;   // target: 지금 재생 중인 목표 지점

    function hint() {}   // Keep scrolling 안내는 js/chapter-race.js에서 처리

    const cur = () => (typeof stations !== 'undefined' && stations[station]) ? stations[station].dataset.chapter : null;

    function animateTo(key, to) {
        cancelAnimationFrame(anim);
        target = to;
        const tgt = to;
        chapterT[key] = to;
        hint(key);
        const from = chapterP[key], c = CH[key];
        const segLen = 1 / (c.stops.length - 1);
        const dur = Math.max(400, c.segSec * 1000 * Math.abs(tgt - from) / segLen);
        const t0 = performance.now();
        const ease = u => u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        const tick = now => {
            const u = Math.min(1, (now - t0) / dur);
            chapterP[key] = from + (tgt - from) * ease(u);
            if (u < 1) anim = requestAnimationFrame(tick); else { target = null; hint(key); }
        };
        anim = requestAnimationFrame(tick);
    }

    window.chapters = {
        // 화살표 · 키: 장면 안에서 처리했으면 true
        step(dir) {
            const k = cur(); if (!k) return false;
            // 재생 중에 또 넘기면: 지금 목표 지점 기준으로 그다음 지점까지
            const st = CH[k].stops, p = target != null ? target : chapterP[k];
            const to = dir > 0 ? st.find(v => v > p + 1e-3) : [...st].reverse().find(v => v < p - 1e-3);
            if (to == null) return false;
            animateTo(k, to);
            return true;
        },
        // 휠: 장면 안에서 처리했으면 true
        wheel(d) {
            const k = cur(); if (!k) return false;
            const p = chapterP[k], now = performance.now(), end = CH[k].end;
            if ((d > 0 && p >= end - 1e-4) || (d < 0 && p <= 0)) {
                // 끝에 닿은 직후 0.6초만 관성 스크롤을 흘려보냄 → 그다음 스크롤은 바로 다음/이전 정거장
                return now - lastScrub < 600;
            }
            cancelAnimationFrame(anim); target = null;
            chapterP[k] = chapterT[k] = Math.max(0, Math.min(end, p + d / (CH[k].wheelScreens * innerHeight)));
            lastScrub = now;
            hint(k);
            return true;
        },
        // 정거장에 들어올 때: 앞에서 오면 처음부터, 뒤에서 돌아오면 끝에서
        enter(fromEnd) {
            const k = cur(); if (!k) return;
            cancelAnimationFrame(anim); target = null;
            chapterP[k] = chapterT[k] = fromEnd ? CH[k].end : 0;
            hint(k);
            lastScrub = performance.now();
        },
    };
}
