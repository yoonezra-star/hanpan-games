import fs from 'node:fs';

const examples = {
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
  html = html.replace(/"dateModified":"[^"]+"/g, '"dateModified":"2026-12-16"');
  fs.writeFileSync(file, html.replace(/[\t ]+$/gm, ''));
  const gameId = { 'mines-beginner-guide': 'mines', 'twenty-48-strategy': 'twenty-48', 'sudoku-classic-guide': 'sudoku-mini' }[id];
  const gameFile = `public/games/${gameId}/index.html`;
  let gameHtml = fs.readFileSync(gameFile, 'utf8');
  gameHtml = gameHtml.replace(/\s*<!-- PRACTICE_LINK_START -->[\s\S]*?<!-- PRACTICE_LINK_END -->/g, '');
  const practiceLink = `\n<!-- PRACTICE_LINK_START --><p><a href="/guides/${id}/#practice-example-title">연습 문제: ${item.title}</a> — 조건을 읽고 판단한 뒤 정답과 근거를 확인하세요.</p><!-- PRACTICE_LINK_END -->\n`;
  gameHtml = gameHtml.replace('</article>', `${practiceLink}</article>`);
  fs.writeFileSync(gameFile, gameHtml.replace(/[\t ]+$/gm, ''));
  console.log(`Updated ${id}`);
}
