(function () {
  const root = document.getElementById('ticPractice');
  if (!root) return;
  const lessons = [
    { board: ['X','X','','O','O','','','',''], turn: 'X', answer: [2], title: '즉시 승리', explanation: '3번에 두면 위쪽 가로줄을 완성합니다. 상대의 위협을 막기 전에 내가 이번 수에 끝낼 수 있는지 먼저 확인하세요.' },
    { board: ['X','X','','','O','','','',''], turn: 'O', answer: [2], title: '즉시 차단', explanation: '3번을 막아야 X의 위쪽 가로줄 완성을 막습니다. 지금은 내 공격을 시작할 여유가 없습니다.' },
    { board: ['X','','','','O','','','','X'], turn: 'O', answer: [1,3,5,7], title: '포크 방어', explanation: '변 가운데 칸에 두면 중앙과 함께 즉시 승리 위협을 만들어 X가 방어하도록 강제합니다. 모서리를 고르면 X가 남은 모서리로 두 방향의 위협을 만듭니다.' }
  ];
  lessons.push(
    { board: ['X','O','X','O','X','','','','O'], turn: 'X', answer: [6], title: '대각선 승리', explanation: '중앙과 모서리를 잇는 대각선이 완성됩니다. 가로와 세로를 확인한 뒤 두 대각선도 빠짐없이 확인하세요.' },
    { board: ['X','O','','','X','','','',''], turn: 'O', answer: [8], title: '대각선 차단', explanation: '상대의 중앙과 모서리 두 돌을 잇는 대각선을 막아야 합니다. 변에 내 돌을 늘려도 상대의 다음 수 승리를 막을 수 없습니다.' }
  );
  // Transform both positions and answers with the same board symmetry.
  function variant(lesson) {
    const turns = Math.floor(Math.random() * 4);
    const flip = Math.random() < 0.5;
    function map(position) {
      let row = Math.floor(position / 3), column = position % 3;
      if (flip) column = 2 - column;
      for (let step = 0; step < turns; step += 1) [row, column] = [column, 2 - row];
      return row * 3 + column;
    }
    const cells = Array(9).fill('');
    lesson.board.forEach((value, position) => { cells[map(position)] = value; });
    return { ...lesson, board: cells, answer: lesson.answer.map(map) };
  }
  let session = lessons.map(variant);
  let missed = new Set();
  let index = 0;
  let correct = 0;
  let attempts = 0;
  let answered = false;
  let firstAttempt = true;
  const status = root.querySelector('[data-status]');
  const board = root.querySelector('[data-board]');
  const feedback = root.querySelector('[data-feedback]');
  const next = root.querySelector('[data-next]');
  const restart = root.querySelector('[data-reset]');
  const retry = root.querySelector('[data-retry]');
  function draw() {
    const lesson = session[index];
    answered = false;
    firstAttempt = true;
    next.disabled = true;
    status.textContent = `${index + 1}/${session.length} · ${lesson.title} · ${lesson.turn} 차례`;
    feedback.textContent = `${lesson.turn}가 둘 빈칸을 선택하세요.`;
    board.replaceChildren();
    lesson.board.forEach(function (value, position) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.textContent = value;
      cell.disabled = Boolean(value);
      cell.setAttribute('aria-label', `${Math.floor(position / 3) + 1}행 ${position % 3 + 1}열, ${value || '빈칸'}${value ? '' : ', 착수 선택'}`);
      cell.addEventListener('click', function () {
        if (answered) return;
        attempts += 1;
        if (!lesson.answer.includes(position)) {
          firstAttempt = false;
          missed.add(lesson.title);
          feedback.textContent = lesson.title.includes('승리') ? '이 수는 줄을 완성하지 못합니다. 내 돌 두 개가 있는 가로·세로·대각선을 확인하세요.' : lesson.title.includes('차단') ? '상대의 두 돌과 남은 빈칸이 한 줄에 있는지 확인하세요. 그 빈칸을 막아야 합니다.' : '모서리를 고르면 상대에게 두 방향의 위협을 허용합니다. 변 가운데를 살펴보세요.';
          return;
        }
        answered = true;
        if (firstAttempt) correct += 1;
        cell.textContent = lesson.turn;
        board.querySelectorAll('button').forEach(function (button) { button.disabled = true; });
        const explanation = lesson.title === '즉시 승리' ? '내 돌 두 개를 잇는 빈칸을 채워 승리합니다. 내 즉시 승리를 먼저 찾는 순서를 기억하세요.' : lesson.title === '즉시 차단' ? '상대 돌 두 개를 잇는 빈칸을 막았습니다. 내 공격보다 즉시 패배 방지가 먼저입니다.' : lesson.explanation;
        feedback.textContent = `정답. ${explanation}`;
        next.disabled = false;
        next.textContent = index === session.length - 1 ? '연습 결과 보기' : '다음 문제';
      });
      board.append(cell);
    });
  }
  next.addEventListener('click', function () {
    if (!answered) return;
    if (index < session.length - 1) { index += 1; draw(); board.querySelector('button:not(:disabled)').focus(); }
    else {
      status.textContent = `${session.length}문제 연습 완료`;
      feedback.textContent = `첫 선택 정답 ${correct}/${session.length} · 전체 선택 ${attempts}회. ${missed.size ? `다시 볼 유형: ${[...missed].join(', ')}.` : '모든 문제를 첫 선택에 맞혔습니다.'} 이 결과는 실제 대국 승률을 뜻하지 않습니다.`;
      retry.disabled = missed.size === 0;
      next.disabled = true;
      restart.focus();
    }
  });
  function start(source) { session = source.map(variant); missed = new Set(); index = 0; correct = 0; attempts = 0; retry.disabled = true; next.textContent = '다음 문제'; draw(); }
  restart.addEventListener('click', function () { start(lessons); });
  retry.addEventListener('click', function () { start(lessons.filter(lesson => missed.has(lesson.title))); });
  draw();
})();
