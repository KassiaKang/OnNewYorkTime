// ===== 요소 가져오기 =====
const track = document.querySelector('.track');
const stations = [...document.querySelectorAll('.station')];
const title = document.querySelector('#station-title');
const label = document.querySelector('#station-label');
const DEFAULT_LABEL = 'This Station is...';
const prevBtn = document.querySelector('#prev');
const nextBtn = document.querySelector('#next');

// ===== 현재 위치 =====
let station = 0; // 몇 번째 정거장
let step = 0;    // 그 정거장의 몇 번째 단계
let activeStep = null; // 지금 보이는 .step 요소

// 정거장의 단계 개수 (.step이 없으면 1로 취급)
function stepCount(i) {
    return Math.max(1, stations[i].querySelectorAll('.step').length);
}

// 아직 안 가본 정거장도 첫 단계가 켜진 상태로 시작 (처음 들어갈 때 레이아웃이 튀지 않게)
stations.forEach(s => s.querySelector('.step')?.classList.add('is-active'));

// 마지막 정거장: 전광판이 커진 그림으로 바뀌고 화살표 숨김
const FINALE_DELAY = 250;   // Station 8로 넘어가고 확대가 시작되기까지 (ms)
let finaleTimer = null;

// 처음으로 되돌리기 (결론 뒤 문이 열릴 때 js/intro.js가 부름)
window.goToStart = () => { station = 0; step = 0; render(); };

// ===== 화면 그리기 =====
function render() {
    // 1) 트랙을 옆으로 밀어서 현재 정거장 보여주기
    track.style.transform = `translateX(-${station * 100}%)`;

    // 2) LED 제목: 정거장(article)의 data-title만 씀
    //    step이 바뀌어도 제목은 그대로, 정거장이 바뀔 때만 아래에서 올라옴
    const currentStep = stations[station].querySelectorAll('.step')[step];
    // 전광판 윗줄: 정거장에 data-label이 있으면 그걸, 없으면 기본 문구
    if (label) label.textContent = stations[station].dataset.label || DEFAULT_LABEL;   // label이 없어도 멈추지 않게

    const newTitle = stations[station].dataset.title || '';
    if (title.textContent !== newTitle) {
        title.textContent = newTitle;
        title.classList.remove('scroll-in');
        void title.offsetWidth; // 애니메이션 다시 시작
        title.classList.add('scroll-in');
        // 안내 방송 (Station 1은 DELAYED 뒤에 이름이 나올 때 js/station1.js가 읽음)
        if (station > 0 && !document.body.classList.contains('intro-open')) window.sfx?.announce(station);
    }

    // 3) 단계가 바뀌면 이벤트 보내기 → 각 비주얼이 애니메이션 시작/정지
    //    (사용법: stepEl.addEventListener('stepenter', ...) / 'stepleave')
    if (currentStep !== activeStep) {
        activeStep?.dispatchEvent(new CustomEvent('stepleave'));
        activeStep = currentStep || null;
        activeStep?.dispatchEvent(new CustomEvent('stepenter'));
    }

    // 4) 현재 단계만 보이게
    stations[station].querySelectorAll('.step').forEach((el, i) => {
        el.classList.toggle('is-active', i === step);
        el.classList.toggle('is-past', i < step);   // 지나간 단계 (pan 전환에서 위로 올라가 있음)
    });

    // 5) 처음/끝에서 화살표 비활성화
    prevBtn.disabled = station === 0 && step === 0 && !document.querySelector('#intro');   // 시작 화면이 있으면 Station 1에서도 ← 가능
    nextBtn.disabled = station === stations.length - 1 && step === stepCount(station) - 1 && !document.querySelector('#intro');

    // 6) 마지막 정거장: 제목이 올라온 뒤 커진 전광판 그림으로 (styles.css body.finale)
    clearTimeout(finaleTimer);
    if (station === stations.length - 1) {
        if (!document.body.classList.contains('finale')) {
            finaleTimer = setTimeout(() => {
                const f = document.querySelector('.finale-led');
                if (f) {   // 커진 전광판에 지금 제목 복사
                    f.querySelector('.led-small').textContent = label ? label.textContent : '';
                    f.querySelector('.led-title').textContent = stations[station].dataset.title || '';
                }
                document.body.classList.add('finale');
            }, FINALE_DELAY);
        }
    } else {
        document.body.classList.remove('finale');
    }
}

// ===== 다음 / 이전 =====
function next() {
    if (window.chapters?.step(1)) return;   // 스크롤 장면 안에서는 다음 멈춤 지점까지 재생 (js/chapters.js)
    if (step < stepCount(station) - 1) {
        step++;                       // 같은 정거장의 다음 단계
    } else if (station < stations.length - 1) {
        station++;                    // 다음 정거장으로
        step = 0;
        render();
        window.chapters?.enter(false);   // 스크롤 장면이면 처음부터
        return;
    } else {
        return window.introEnd?.();   // 마지막 정거장에서 → : 시작 화면(문 닫힘)으로 돌아가 결론 글 (js/intro.js)
    }
    render();
}

function prev() {
    // Station 1 첫 화면에서 ← → 시작 화면(소개 글)으로 돌아감 (js/intro.js)
    if (window.chapters?.step(-1)) return;   // 스크롤 장면 안에서는 이전 멈춤 지점까지
    if (station === 0 && step === 0 && window.introBack) return window.introBack();
    if (step > 0) {
        step--;
    } else if (station > 0) {
        station--;
        step = stepCount(station) - 1; // 이전 정거장의 마지막 단계로
        render();
        window.chapters?.enter(true);  // 스크롤 장면이면 끝에서부터
        return;
    }
    render();
}

// ===== 입력 연결 =====
nextBtn.addEventListener('click', next);
// 마지막 정거장(화살표 숨김)에서는 화면 아무 데나 클릭해도 다음으로
document.querySelector('.stage').addEventListener('click', (e) => {
    if (document.body.classList.contains('finale') && !e.target.closest('button')) next();
});

// ===== 스크롤(마우스 휠 · 트랙패드)로도 넘기기 =====
// 아래/오른쪽으로 스크롤 = 다음, 위/왼쪽 = 이전. 한 번 넘기면 잠깐 쉬어서 여러 장이 한꺼번에 넘어가지 않게
{
    const THRESHOLD = 40;   // 이만큼 스크롤이 모이면 한 장 넘김
    const COOLDOWN = 1100;  // 넘긴 뒤 다음 스크롤을 받기까지 (ms)
    let acc = 0, locked = false, idle = null, s1Block = 0;   // s1Block: Station 1에서 마지막으로 막은 스크롤 시각

    window.addEventListener('wheel', (e) => {
        const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;

        // Station 1 첫 화면에서 DELAYED가 깜빡이는 동안은 스크롤로 안 넘어감 (본문이 나타나면 넘어감)
        const s1 = document.querySelector('#station-1');
        // 본문이 나온 뒤에도, DELAYED 동안 굴리던 스크롤(관성 포함)이 계속 이어지면 막음 → 스크롤을 한 번 멈췄다가 다시 굴려야 넘어감
        const now = performance.now();
        if (!document.body.classList.contains('intro-open') && station === 0) {
            if (s1?.classList.contains('intro')) { s1Block = now; acc = 0; return; }
            if (now - s1Block < 700) { s1Block = now; acc = 0; return; }
        }


        // The Race · 전광판 장면: 스크롤한 만큼 장면이 진행됨 (js/chapters.js). 장면 끝에 닿으면 아래로 내려가 다음/이전 정거장
        if (!document.body.classList.contains('intro-open') && !locked && window.chapters?.wheel(d)) { acc = 0; return; }

        if (locked) return;
        acc += d;
        clearTimeout(idle);
        idle = setTimeout(() => { acc = 0; }, 200);
        if (Math.abs(acc) < THRESHOLD) return;

        const dir = Math.sign(acc);
        acc = 0;
        locked = true;
        setTimeout(() => { locked = false; }, COOLDOWN);

        if (document.body.classList.contains('intro-open')) {
            if (dir > 0) window.introForward?.();   // 소개 글 → 창문 화면 / 결론 글 → 문 열림
            else window.introBackward?.();          // 결론 글 → 다시 Station 8
            return;
        }
        if (dir > 0) next(); else prev();
    }, { passive: true });
}
prevBtn.addEventListener('click', prev);

document.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('intro-open')) return;   // 시작 화면 동안은 무시
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
});

render();
