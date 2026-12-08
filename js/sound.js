// =====================================================
// 효과음 (Web Audio로 직접 만든 소리 · 파일 없이 동작)
// window.sfx.doors()  → 지하철 "띵동띵동" 차임 + 문 미끄러지는 소리 + 닫힐 때 "턱"
// window.sfx.depart() → 출발: 바퀴 "덜컹덜컹" + 진동 (소개 글 → 창문 화면으로 넘어갈 때)
// window.sfx.ambientStart() / ambientStop() → 창문 화면에 있는 동안 계속 작게 깔리는 객차 소음
// 실제 녹음 파일로 바꾸고 싶으면: rootfolder/sound/door.mp3 를 넣고 아래 FILE 을 켜기
// =====================================================
{
    const FILE = 'rootfolder/sound/stand_clear.m4a';   // START 누르면: "Stand clear of the closing doors, please" 녹음 (원래 띵동 + 합성 문소리 대신)
    const FILE_DEPART = null;     // 예: 'rootfolder/sound/depart.mp3' (출발 소리 파일)
    const CHIME_FILE = 'rootfolder/sound/door_chime.mp3';   // 문 닫힐 때 띵동띵동 (실제 녹음에서 잘라냄)
    const CHIME_VOL = 0.8;
    const VOLUME = 0.6;           // 전체 소리 크기 (0 ~ 1)
    const CLOSE_MS = 1400;        // 문 닫히는 시간 (styles.css · intro.js와 같게)

    let ctx = null;
    const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
    // 아직 소리가 허용되지 않았을 때(START 누르기 전)는 예약하지 않기 — 안 그러면 START 순간 밀린 소리가 한꺼번에 남
    const live = () => ac().state === 'running';

    // 종 같은 소리 한 번 (기본음 + 배음, 빠르게 울리고 천천히 사라짐)
    function bell(t, freq, len = 0.9, gain = 0.32) {
        const c = ac(), out = c.createGain();
        out.gain.setValueAtTime(0.0001, t);
        out.gain.exponentialRampToValueAtTime(gain * VOLUME, t + 0.01);
        out.gain.exponentialRampToValueAtTime(0.0001, t + len);
        out.connect(c.destination);
        [[1, 1], [2, 0.18], [3, 0.05]].forEach(([m, g]) => {
            const o = c.createOscillator(), og = c.createGain();
            o.type = 'sine'; o.frequency.value = freq * m; og.gain.value = g;
            o.connect(og).connect(out); o.start(t); o.stop(t + len + 0.05);
        });
    }

    // 잡음 (문이 미끄러지는 "쉬익" · 닫히는 "턱")
    function noise(t, len, { type = 'bandpass', freq = 1200, q = 0.8, gain = 0.2, attack = 0.05 } = {}) {
        const c = ac(), n = Math.ceil(c.sampleRate * len);
        const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const src = c.createBufferSource(); src.buffer = buf;
        const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(gain * VOLUME, t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        src.connect(f).connect(g).connect(c.destination);
        src.start(t); src.stop(t + len);
        return f;
    }

    function doors() {
        if (FILE) { const a = new Audio(FILE); a.volume = VOLUME; a.play().catch(() => {}); return; }
        const c = ac(); c.resume();
        const t = c.currentTime + 0.02;
        // 1) 띵동-띵동: 실제 뉴욕 지하철 녹음 (rootfolder/sound/door_chime.mp3)
        //    파일이 없으면 코드로 만든 차임으로 대신함
        const chime = new Audio(CHIME_FILE);
        chime.volume = Math.min(1, CHIME_VOL * VOLUME / 0.6);
        chime.play().catch(() => {
            const HI = 659, LO = 523;
            [[0, HI], [0.5, LO], [1.1, HI], [1.6, LO]].forEach(([dt, f], k) =>
                bell(t + dt, f, k === 3 ? 1.3 : 0.85, 0.32));
        });
        // 2) 문 미끄러지는 소리: 공기 빠지는 "쉬익"이 점점 낮아짐
        const slide = noise(t + 0.15, CLOSE_MS / 1000, { freq: 1800, q: 0.7, gain: 0.12, attack: 0.12 });
        slide.frequency.setValueAtTime(1800, t + 0.15);
        slide.frequency.exponentialRampToValueAtTime(500, t + 0.15 + CLOSE_MS / 1000);
        // 3) 문이 맞닿을 때 "턱" (낮은 쿵 + 짧은 잡음)
        const hit = t + CLOSE_MS / 1000;
        noise(hit, 0.25, { type: 'lowpass', freq: 400, q: 1, gain: 0.5, attack: 0.005 });
        const o = c.createOscillator(), g = c.createGain();
        o.frequency.setValueAtTime(110, hit); o.frequency.exponentialRampToValueAtTime(55, hit + 0.2);
        g.gain.setValueAtTime(0.0001, hit); g.gain.exponentialRampToValueAtTime(0.5 * VOLUME, hit + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, hit + 0.25);
        o.connect(g).connect(c.destination); o.start(hit); o.stop(hit + 0.3);
    }

    // 마지막(결론 글 뒤) 문이 다시 열릴 때: 띵동 차임 + 문 열리며 "쉬익" (닫힐 때와 반대로 높아짐, "턱"은 없음)
    function doorsOpen() {
        if (!live()) return;
        const c = ac(); c.resume();
        const t = c.currentTime + 0.02;
        const chime = new Audio(CHIME_FILE);
        chime.volume = Math.min(1, CHIME_VOL * VOLUME / 0.6);
        chime.play().catch(() => {
            const HI = 659, LO = 523;
            [[0, HI], [0.5, LO]].forEach(([dt, f], k) => bell(t + dt, f, k === 1 ? 1.3 : 0.85, 0.32));
        });
        const slide = noise(t + 0.1, CLOSE_MS / 1000, { freq: 600, q: 0.7, gain: 0.12, attack: 0.1 });
        slide.frequency.setValueAtTime(600, t + 0.1);
        slide.frequency.exponentialRampToValueAtTime(1800, t + 0.1 + CLOSE_MS / 1000);
    }

    // 출발: 바퀴 "덜컹덜컹"이 점점 빨라짐 + 밑에 깔리는 진동
    const DEPART_S = 2.8;   // 출발 소리 길이 (초)
    function depart() {
        if (FILE_DEPART) { const a = new Audio(FILE_DEPART); a.volume = VOLUME; a.play().catch(() => {}); return; }
        const c = ac(); c.resume();
        const t = c.currentTime + 0.02, end = t + DEPART_S;

        // 1) 바닥에 깔리는 진동 (낮은 잡음)
        const rum = noise(t, DEPART_S, { type: 'lowpass', freq: 180, q: 0.7, gain: 1.3, attack: 0.6 });
        rum.frequency.linearRampToValueAtTime(320, end);

        // (모터 "우웅~" 전자음은 뺌 — 진동 + 바퀴 소리만)

        // 3) 바퀴 "덜컹-덜컹" (두 번씩, 점점 빨라짐)
        let gap = 0.62, at = t + 0.35;
        while (at < end - 0.2) {
            [0, 0.11].forEach(d => {
                const h = at + d;
                noise(h, 0.09, { type: 'bandpass', freq: 260, q: 1.4, gain: 0.9, attack: 0.004 });
            });
            at += gap;
            gap = Math.max(0.24, gap * 0.82);
        }
    }

    // ===== 달리는 동안 계속 작게 깔리는 소리 (객차 안 소음) =====
    // 낮은 "우르르" 진동 + 아주 작은 모터 "웅" + 가끔 바퀴 "덜컹-덜컹" · 천천히 커졌다 작아졌다 함
    const AMBIENT = 0.18;   // 깔리는 소리 크기 (출발 소리 대비, 0 ~ 1)
    let amb = null;
    function ambientStart(delay = 0) {
        if (amb) return;
        const c = ac(); c.resume();
        const t = c.currentTime + delay;
        const master = c.createGain();
        master.gain.setValueAtTime(0.0001, c.currentTime);
        master.gain.setValueAtTime(0.0001, t);
        master.gain.exponentialRampToValueAtTime(AMBIENT * VOLUME, t + 2.5);   // 2.5초에 걸쳐 서서히
        master.connect(c.destination);

        // 1) 진동: 끝없이 반복되는 낮은 잡음, 소리 결이 천천히 흔들림
        const len = c.sampleRate * 3, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }   // 갈색 잡음 (낮은 소리 위주)
        const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
        const lfo = c.createOscillator(), lfoG = c.createGain();
        lfo.frequency.value = 0.13; lfoG.gain.value = 90;            // 7~8초 주기로 결이 흔들림
        lfo.connect(lfoG).connect(lp.frequency);
        const rg = c.createGain(); rg.gain.value = 1.4;
        src.connect(lp).connect(rg).connect(master);

        // 2) 모터 "웅" (아주 작게)
        const hum = c.createOscillator(), hg = c.createGain();
        hum.type = 'triangle'; hum.frequency.value = 96; hg.gain.value = 0.05;
        hum.connect(hg).connect(master);

        src.start(t); lfo.start(t); hum.start(t);

        // 3) 바퀴 "덜컹-덜컹": 1.1~1.7초마다 한 번씩
        const clack = () => {
            const n = c.currentTime + 0.05;
            [0, 0.12].forEach(dt => {
                const nb = c.createBufferSource(); nb.buffer = buf;
                const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 240; f.Q.value = 1.3;
                const g = c.createGain();
                g.gain.setValueAtTime(0.0001, n + dt);
                g.gain.exponentialRampToValueAtTime(0.9, n + dt + 0.004);
                g.gain.exponentialRampToValueAtTime(0.0001, n + dt + 0.1);
                nb.connect(f).connect(g).connect(master);
                nb.start(n + dt, Math.random() * 2); nb.stop(n + dt + 0.12);
            });
            amb && (amb.timer = setTimeout(clack, 1100 + Math.random() * 600));
        };
        amb = { master, nodes: [src, lfo, hum], timer: setTimeout(clack, delay * 1000 + 800) };
    }
    function ambientStop(fade = 1.5) {
        if (!amb) return;
        const c = ac(), a = amb; amb = null;
        clearTimeout(a.timer);
        a.master.gain.cancelScheduledValues(c.currentTime);
        a.master.gain.setValueAtTime(Math.max(a.master.gain.value, 0.0001), c.currentTime);
        a.master.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + fade);
        a.nodes.forEach(n => n.stop(c.currentTime + fade + 0.05));
    }

    // ===== 정거장 바뀔 때: 작고 부드러운 "띵" 한 번 =====
    // (예전 버전: station_chime.mp3 = 문 차임 첫 띵동 / announce.mp3 = "This station is..." 목소리 — 지금은 안 씀)
    const ANNOUNCE = true;          // false로 하면 정거장 소리 끔
    const ANNOUNCE_VOL = 0.12;      // 작게
    function announce() {
        if (!ANNOUNCE || !live()) return;
        const c = ac(); c.resume();
        const t = c.currentTime + 0.02;
        // 마림바처럼 둥근 소리 하나
        [[0, 523]].forEach(([dt, f]) => {   // "띵" 한 번 (도)
            const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
            o.type = 'sine'; o.frequency.value = f;
            o2.type = 'sine'; o2.frequency.value = f * 4;          // 살짝 맑은 배음
            const g2 = c.createGain(); g2.gain.value = 0.08;
            g.gain.setValueAtTime(0.0001, t + dt);
            g.gain.exponentialRampToValueAtTime(ANNOUNCE_VOL * VOLUME / 0.6, t + dt + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.9);
            o.connect(g); o2.connect(g2).connect(g); g.connect(c.destination);
            o.start(t + dt); o2.start(t + dt); o.stop(t + dt + 1); o2.stop(t + dt + 1);
        });
    }

    // ===== 캐릭터 말소리 (동물의 숲 "외계어") =====
    // 글자마다 그 글자 소리(아·부·쿠…)를 아주 빠르고 높게 재생 → 읽는 것 같은데 알아들을 수 없는 말
    // 글자 소리 모음: js/animalese-data.js
    const BLIP = true;            // false로 하면 말소리 끔
    const BLIP_VOL = 0.2;         // 말소리 크기
    const BLIP_GAP = 110;         // 소리 사이 최소 간격 (ms) — 글자가 더 빨리 나와도 소리는 이 간격으로
    const BLIP_LEN = 0.085;       // 글자 소리 하나 길이 (초)
    const VOICES = {              // 캐릭터별 목소리: 재생 속도(=높이). 클수록 빠르고 높음
        lily:  2.3,
        shawn: 1.75,
        jake:  1.55,
    };
    let letterBuf = null, lastBlip = 0;
    function loadLetters() {
        if (letterBuf || !window.ANIMALESE) return;
        const bin = atob(window.ANIMALESE.data), u = new Uint8Array(bin.length);
        for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
        letterBuf = 'loading';
        ac().decodeAudioData(u.buffer).then(b => { letterBuf = b; }).catch(() => { letterBuf = null; });
    }
    function blip(who, ch) {
        if (!BLIP || !live()) return;
        loadLetters();
        const lower = (ch || '').toLowerCase();
        const k = window.ANIMALESE ? window.ANIMALESE.letters.indexOf(lower) : -1;
        if (k < 0 || !(letterBuf instanceof AudioBuffer)) return;
        const now = performance.now();
        if (now - lastBlip < BLIP_GAP) return;
        lastBlip = now;
        const c = ac(); c.resume();
        const t = c.currentTime + 0.005;
        const src = c.createBufferSource(); src.buffer = letterBuf;
        // 캐릭터 목소리 + 글자마다 살짝 다른 높이 (억양)
        src.playbackRate.value = (VOICES[who] || 1.8) * Math.pow(2, (((lower.charCodeAt(0) * 5) % 7) - 3) / 24);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(BLIP_VOL * VOLUME / 0.6, t + 0.006);
        g.gain.setValueAtTime(BLIP_VOL * VOLUME / 0.6, t + BLIP_LEN * 0.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + BLIP_LEN);
        src.connect(g).connect(c.destination);
        src.start(t, k * window.ANIMALESE.slot, BLIP_LEN * src.playbackRate.value);
        src.stop(t + BLIP_LEN + 0.01);
    }
    // 첫 클릭(START) 때 미리 글자 소리를 풀어두기
    document.addEventListener('click', loadLetters, { once: true });

    // ===== Station 6 기차 경주: 기차 하나가 출발할 때 "슈욱 + 덜컹덜컹" (짧고 작게) =====
    const TRAIN_VOL = 0.35;      // 기차 소리 크기
    function trainGo(k = 0) {
        if (!live()) return;
        const c = ac();
        const t = c.currentTime + 0.01;
        const v = TRAIN_VOL / 0.35;
        // 1) 출발하며 "슈욱~" (바람 소리가 점점 높아지며 지나감)
        const w = noise(t, 1.1, { type: 'bandpass', freq: 400, q: 1.1, gain: 0.22 * v, attack: 0.25 });
        w.frequency.setValueAtTime(350 + k * 40, t);
        w.frequency.exponentialRampToValueAtTime(1400 + k * 120, t + 1.1);
        // 2) 바퀴 "덜컹-덜컹" 두 번, 점점 빨라짐
        [0.12, 0.24, 0.5, 0.6].forEach(dt =>
            noise(t + dt, 0.08, { type: 'bandpass', freq: 240 + k * 15, q: 1.4, gain: 0.6 * v, attack: 0.004 }));
    }

    window.sfx = { doors, doorsOpen, depart, ambientStart, ambientStop, announce, blip, trainGo };
}
