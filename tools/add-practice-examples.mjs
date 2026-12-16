import fs from 'node:fs';

const examples = {
  'freecell-classic-strategy': {
    title: '빈 열을 목적지로 쓰면 이동 한도가 달라집니다',
    intro: '한판게임 프리셀의 묶음 이동 한도는 (빈 임시칸 수 + 1)에 사용 가능한 빈 열 하나마다 2를 곱해 계산합니다. 목적지가 빈 열이면 그 열은 보조 작업 공간에서 제외합니다. 카드 묶음은 색이 번갈아 나오며 숫자가 하나씩 내려가야 합니다.',
    board: '빈 임시칸: 2개\n빈 열: 1개\n옮길 묶음: 검정 7 → 빨강 6 → 검정 5 → 빨강 4',
    question: '이 네 장을 비어 있는 열로 한 번에 옮길 수 있을까요?',
    answer: '옮길 수 없습니다. 유일한 빈 열을 목적지로 쓰면 보조 빈 열은 0개입니다. 한도는 (2+1)×1=3장이므로 네 장 묶음은 거절됩니다. 일반 최대 묶음 표시와 특정 목적지로 옮길 때의 한도가 다를 수 있는 이유입니다.',
    followup: '목적지가 빨강 8로 끝나는 다른 열이라면 빈 열 하나를 보조 공간으로 쓸 수 있습니다. 한도는 (2+1)×2=6장으로 늘어 네 장을 옮길 수 있습니다. 네 장을 빈 열로 옮기려면 임시칸을 하나 더 비워 4장 한도를 만들거나 별도의 빈 열을 추가로 확보해야 합니다.',
    mistake: '한도가 충분해도 색과 숫자 연결이 틀리면 이동할 수 없습니다. 묶음 내부 순서, 목적지 카드와 첫 카드의 연결, 목적지를 제외한 작업 공간 순서로 확인하세요. 임시칸에 있는 카드를 치울 때는 그 카드의 복귀 경로까지 계획해야 합니다.',
  },
  'tic-tac-toe-strategy': {
    title: '상대의 대각선 모서리 포크 막기',
    intro: 'X가 먼저 시작해 왼쪽 위와 오른쪽 아래를 차지하고, O가 중앙에 있는 상황입니다. 지금은 O 차례입니다. 숫자는 위에서 아래, 왼쪽에서 오른쪽 순서의 칸 번호입니다.',
    board: '칸 번호          현재 보드\n1 | 2 | 3       X | . | .\n4 | 5 | 6       . | O | .\n7 | 8 | 9       . | . | X',
    question: 'O는 모서리 3번과 변의 가운데 2번 중 어디에 두는 편이 안전할까요?',
    answer: '2번이 안전합니다. O가 2번에 두면 2·5·8의 즉시 승리 위협이 생겨 X는 8번을 막아야 합니다. O는 이후 X의 7·8·9 위협을 7번으로 막을 수 있습니다. 그 뒤에도 양쪽이 최선으로 두면 무승부입니다. 대칭인 4·6·8번도 같은 원리로 대응할 수 있습니다.',
    followup: 'O가 3번 모서리에 두면 X는 7번에 둘 수 있습니다. X의 1·4·7과 7·8·9 두 줄이 동시에 두 돌이 되므로 O는 4번과 8번을 한 수로 모두 막을 수 없습니다. 보드에 이 순서를 직접 표시해 두 위협이 생기는지 확인하세요.',
    mistake: '중앙 다음에는 무조건 모서리라는 규칙만 따르면 이 배치에서 포크를 허용합니다. 내 즉시 승리, 상대의 즉시 승리 차단, 상대 포크 차단을 현재 보드에서 차례로 확인하세요. 이 예시에서 변을 고르는 이유는 상대에게 차단 수를 강제하기 때문입니다.',
  },
  'brick-break-strategy': {
    title: '벽 반사 뒤 공이 도착할 위치 계산하기',
    intro: '아래는 반사를 이해하기 위한 단순화한 예시입니다. 공 중심이 움직일 수 있는 가로 범위를 0~100, 현재 위치를 x=80으로 두고, 패들 높이까지 내려오는 동안 오른쪽으로 40만큼 이동한다고 가정합니다. 벽돌이나 아이템 충돌은 없습니다.',
    board: '왼쪽 벽 0                 오른쪽 벽 100\n현재 공 x=80 → 오른쪽 아래로 이동\n패들 높이까지 가로 이동량: +40',
    question: '패들을 오른쪽 끝에 둘까요, x=80 부근에 둘까요?',
    answer: 'x=80 부근이 예상 도착 지점입니다. 공은 오른쪽 벽까지 20을 이동한 뒤 남은 20만큼 왼쪽으로 되돌아옵니다. 현재 공을 계속 따라 오른쪽 끝으로 가면 반사 후 돌아오는 공을 놓칠 수 있습니다. 실제 판에서는 공 반지름과 패들 폭 때문에 정확한 좌표는 달라집니다.',
    followup: '현재 위치가 x=90이고 같은 시간 동안 오른쪽으로 40 이동한다면 벽까지 10, 반사 뒤 왼쪽으로 30이므로 예상 도착점은 x=70입니다. 공이 벽돌에 맞아 방향이 바뀌면 이전 계산을 버리고 새 궤적부터 다시 봅니다.',
    mistake: '패들을 움직여 공을 받는 것과 반사각으로 남은 벽돌을 겨냥하는 것은 연속된 두 판단입니다. 먼저 공이 패들 범위 안에 도착하게 하고, 여유가 있을 때 맞는 위치를 조절하세요. 목숨이 적다면 아이템보다 복귀 지점을 우선합니다.',
  },
  'snake-garden-guide': {
    title: '먹이는 가깝지만 출구가 없는 길',
    intro: '벽으로 둘러싸인 작은 통로를 따로 그린 학습용 도식입니다. #은 벽, H는 머리, F는 먹이, 점은 빈칸입니다. 머리는 오른쪽을 향하며 몸은 머리 왼쪽으로 이어져 있다고 가정합니다.',
    board: '########\n...HF###\n...#####\n........',
    question: '바로 오른쪽 먹이를 먹으면 다음 이동은 안전할까요?',
    answer: '안전하지 않습니다. F의 위·오른쪽·아래가 벽이고 왼쪽은 방금 이동해 온 몸통입니다. 먹이를 먹는 데 성공해도 다음 이동의 출구가 없습니다. 현재 H 아래도 벽이므로 이 도식에서는 위기로 들어온 이전 선택부터 복기해야 합니다.',
    followup: 'F 아래 벽을 빈칸으로 바꾸면 먹이를 먹고 아래로 빠져나갈 후보 경로가 생깁니다. 그래도 그 다음 칸의 벽·몸통까지 확인해야 합니다. 한 칸이 열려 있다는 사실만으로 긴 몸 전체가 통과할 수 있는 것은 아닙니다.',
    mistake: '먹이까지의 거리만 보고 이동하면 먹은 직후 몸이 길어지는 상황을 놓칩니다. 먹이 도착, 다음 회전, 큰 순환 경로로 복귀하는 세 구간을 함께 보세요. 꼬리가 곧 비울 것이라는 예상만으로 현재 몸통 칸에 진입하지 마세요.',
  },
  'mines-beginner-guide': {
    title: '닫힌 칸 세 개로 배우는 확정 추론',
    intro: '아래는 경계의 일부만 따로 그린 학습용 도식입니다. A·B·C는 닫힌 칸이며, 각 숫자에 닿는 미확인 칸은 설명에 적힌 칸뿐이라고 가정합니다. 실제 판에서는 도식 밖의 인접 칸도 반드시 세어야 합니다.',
    board: '닫힌 칸:  A  B  C\n단서 ①: A+B = 1\n단서 ②: A+B+C = 1',
    question: 'A와 B 중 어디가 지뢰인지 모를 때 C를 열어도 될까요?',
    answer: 'C는 안전합니다. A와 B에 이미 지뢰 한 개가 있어야 하므로, 세 칸 전체에도 지뢰가 하나라는 두 번째 단서에서 C에 지뢰가 있을 여지가 없습니다. A와 B의 개별 위치는 아직 확정되지 않습니다.',
    followup: '두 번째 단서가 A+B+C=2로 바뀐다면 C가 지뢰입니다. 숫자의 모양을 외우기보다 두 단서가 공유하는 칸을 빼서 남는 조건을 읽으세요.',
    mistake: '깃발을 먼저 꽂고 그 깃발을 증거로 다시 사용하는 것은 순환 추론입니다. 확정되지 않은 깃발이 있다면 연쇄 열기를 쓰기 전에 원래 숫자 조건부터 복원하세요.',
  },
  'twenty-48-strategy': {
    title: '한 번의 이동 결과를 먼저 계산하기',
    intro: '아래는 4×4 판에서 한 행만 떼어낸 예시입니다. 점은 빈칸입니다. 새 타일이 생성되기 전의 합치기 결과를 계산하는 연습이며, 실제 다음 판에는 빈칸 중 한 곳에 새 타일이 추가됩니다.',
    board: '이동 전:  2   2   4   .\n방향:     왼쪽',
    question: '왼쪽으로 한 번 밀면 8 하나가 될까요, 4 두 개가 될까요?',
    answer: '결과는 4, 4, 빈칸, 빈칸입니다. 앞의 2 두 개가 합쳐져 생긴 4는 같은 이동에서 다시 합쳐지지 않습니다. 다음 왼쪽 이동에서 두 4를 합칠 수 있지만, 그 전에 새 타일이 생성된 보드 전체를 확인해야 합니다.',
    followup: '4, 4, 4, 4를 왼쪽으로 밀면 8, 8, 빈칸, 빈칸이 됩니다. 16 하나가 되지 않습니다. 같은 이동 중 한 타일은 한 번만 합쳐진다는 규칙으로 다른 행도 계산해 보세요.',
    mistake: '큰 타일이 생긴다는 이유만으로 움직이면 고정한 모서리가 풀릴 수 있습니다. 합쳐지는 숫자와 함께 큰 타일의 최종 위치, 이동 후 빈칸 수를 확인하세요. 모서리 전략도 모든 판의 승리를 보장하지는 않습니다.',
  },
  'sudoku-classic-guide': {
    title: '후보가 둘이어도 숫자를 확정하는 경우',
    intro: '한 행의 빈칸 세 개에 들어갈 숫자가 2·5·8뿐이라고 가정합니다. 후보는 같은 열과 3×3 박스의 숫자까지 제외한 결과입니다. A·B·C는 이 행의 서로 다른 빈칸입니다.',
    board: 'A 후보: {2, 5}\nB 후보: {2, 5}\nC 후보: {5, 8}',
    question: '어느 칸부터 확정할 수 있을까요?',
    answer: 'C는 8입니다. 이 행에서 8을 넣을 수 있는 곳이 C뿐이기 때문입니다. A와 B가 2와 5를 나눠 가져야 한다는 후보 쌍으로 생각해도 같은 결론을 얻습니다. A와 B의 순서는 아직 정할 수 없습니다.',
    followup: 'C를 8로 채운 뒤 같은 열과 박스에서 8 후보를 지우세요. 단, 이 행에 표시하지 않은 다른 빈칸이 있거나 후보를 빠뜨렸다면 결론은 달라집니다. 후보 목록의 완전성이 추론의 전제입니다.',
    mistake: '후보가 두 개인 칸을 무작정 찍으면 이후 입력이 모두 그 추측에 의존하게 됩니다. 확정 근거가 없다면 메모로 남기고 다른 행·열·박스에서 특정 숫자의 유일한 자리를 찾으세요.',
  },
};

for (const [id, item] of Object.entries(examples)) {
  if (process.argv[2] && process.argv[2] !== id) continue;
  const file = `public/guides/${id}/index.html`;
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/\s*<!-- PRACTICE_EXAMPLE_START -->[\s\S]*?<!-- PRACTICE_EXAMPLE_END -->/g, '');
  const block = `\n<!-- PRACTICE_EXAMPLE_START -->
<section aria-labelledby="practice-example-title">
<h2 id="practice-example-title">${item.title}</h2>
<p>${item.intro}</p>
<pre style="overflow-x:auto;padding:16px;border:1px solid currentColor;line-height:1.8" aria-label="연습 문제의 조건">${item.board}</pre>
<h3>직접 판단해 보기</h3><p>${item.question}</p>
<details><summary>정답과 판단 근거 확인</summary><p>${item.answer}</p></details>
<h3>조건을 바꿔 다시 풀기</h3><p>${item.followup}</p>
<h3>이 예시에서 피할 실수</h3><p>${item.mistake}</p>
<p><small>학습용 예시 보강: <time datetime="2026-12-16">2026년 12월 16일</time></small></p>
</section>
<!-- PRACTICE_EXAMPLE_END -->`;
  html = html.replace('</article>', `${block}\n</article>`);
  if (id === 'tic-tac-toe-strategy') {
    html = html.replace(/\s*<!-- TIC_PRACTICE_START -->[\s\S]*?<!-- TIC_PRACTICE_END -->/g, '');
    html = html.replace('</article>', `
<!-- TIC_PRACTICE_START -->
<section id="ticPractice" aria-labelledby="ticPracticeTitle">
<h2 id="ticPracticeTitle">틱택토 전술 연습장</h2>
<p>가로줄과 대각선의 승리·차단, 포크 방어를 다섯 문제로 연습합니다. 보드는 시작할 때 회전·반전되며, 오답을 고르면 이유를 읽고 다시 선택할 수 있습니다. 결과에서 틀린 유형만 모아 다시 풀 수 있습니다.</p>
<img src="/assets/game-art/tic-tac-toe.webp" alt="한판게임 틱택토 게임 화면" width="640" height="360" loading="lazy" style="max-width:100%;height:auto">
<noscript><p>전술 연습은 JavaScript가 필요합니다. 위 학습용 보드의 정답과 수순은 스크립트 없이도 펼쳐 볼 수 있습니다.</p></noscript>
<p data-status role="status">연습 준비 중</p>
<div data-board aria-label="전술 문제 보드"></div>
<p data-feedback aria-live="polite" aria-atomic="true"></p>
<button type="button" class="button primary" data-next disabled>다음 문제</button>
<button type="button" class="button secondary" data-reset>처음부터 연습</button>
<button type="button" class="button secondary" data-retry disabled>틀린 유형 다시 풀기</button>
</section>
<style>#ticPractice [data-board]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;max-width:330px;aspect-ratio:1;gap:6px}#ticPractice [data-board] button{min-width:0;min-height:44px;border:2px solid currentColor;background:#fff;color:#222;font-size:32px;font-weight:700;border-radius:4px}#ticPractice [data-board] button:disabled{opacity:1;background:#ececec;color:#333}#ticPractice [data-board] button:not(:disabled):hover{background:#fff4ba}#ticPractice button:focus-visible{outline:3px solid #1869ac;outline-offset:3px}#ticPractice [data-feedback]{min-height:96px}</style>
<script src="/assets/tic-practice.js?v=20261216-2" defer></script>
<!-- TIC_PRACTICE_END -->
</article>`);
  }
  html = html.replace(/"dateModified":"[^"]+"/g, '"dateModified":"2026-12-16"');
  fs.writeFileSync(file, html.replace(/[\t ]+$/gm, ''));
  const gameId = { 'tic-tac-toe-strategy': 'tic-tac-toe', 'brick-break-strategy': 'brick-break', 'snake-garden-guide': 'snake-garden', 'mines-beginner-guide': 'mines', 'twenty-48-strategy': 'twenty-48', 'sudoku-classic-guide': 'sudoku-mini' }[id];
  const gameFile = `public/games/${gameId || (id === 'freecell-classic-strategy' ? 'freecell-classic' : '')}/index.html`;
  let gameHtml = fs.readFileSync(gameFile, 'utf8');
  gameHtml = gameHtml.replace(/\s*<!-- PRACTICE_LINK_START -->[\s\S]*?<!-- PRACTICE_LINK_END -->/g, '');
  const practiceLink = `\n<!-- PRACTICE_LINK_START --><p><a href="/guides/${id}/#practice-example-title">연습 문제: ${item.title}</a> — 조건을 읽고 판단한 뒤 정답과 근거를 확인하세요.</p><!-- PRACTICE_LINK_END -->\n`;
  gameHtml = gameHtml.replace('</article>', `${practiceLink}</article>`);
  fs.writeFileSync(gameFile, gameHtml.replace(/[\t ]+$/gm, ''));
  console.log(`Updated ${id}`);
}

const homeFile = 'public/index.html';
let home = fs.readFileSync(homeFile, 'utf8');
if (!home.includes('href="/guides/tic-tac-toe-strategy/#ticPractice"')) {
  home = home.replace('<a class="featured-link" href="/guides/mines-beginner-guide/">', '<a class="featured-link" href="/guides/tic-tac-toe-strategy/#ticPractice"><strong>틱택토 전술 연습장</strong><span>다섯 문제로 승리·차단·포크를 판단하고 틀린 유형을 다시 풀어보세요.</span></a>\n    <a class="featured-link" href="/guides/mines-beginner-guide/">');
  fs.writeFileSync(homeFile, home);
}
