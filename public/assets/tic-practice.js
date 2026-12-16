(function () {
  const root = document.getElementById('ticPractice');
  if (!root) return;
  const lessons = [
    { board: ['X','X','','O','O','','','',''], turn: 'X', answer: [2], title: '즉시 승리', explanation: '3번에 두면 위쪽 가로줄을 완성합니다. 상대의 위협을 막기 전에 내가 이번 수에 끝낼 수 있는지 먼저 확인하세요.' },
    { board: ['X','X','','','O','','','',''], turn: 'O', answer: [2], title: '즉시 차단', explanation: '3번을 막아야 X의 위쪽 가로줄 완성을 막습니다. 지금은 내 공격을 시작할 여유가 없습니다.' },
    { board: ['X','','','','O','','','','X'], turn: 'O', answer: [1,3,5,7], title: '포크 방어', explanation: '변 가운데 칸에 두면 중앙과 함께 즉시 승리 위협을 만들어 X가 방어하도록 강제합니다. 모서리를 고르면 X가 남은 모서리로 두 방향의 위협을 만듭니다.' }
  ];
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
  function draw() {
    const lesson = lessons[index];
    answered = false;
    firstAttempt = true;
    next.disabled = true;
    status.textContent = `${index + 1}/${lessons.length} · ${lesson.title} · ${lesson.turn} 차례`;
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
          feedback.textContent = index === 0 ? '이 수로는 이번 차례에 줄이 완성되지 않습니다. 내 돌 두 개가 있는 줄을 찾아보세요.' : index === 1 ? '상대가 다음 수에 3번으로 승리할 수 있습니다. 즉시 위협을 먼저 막으세요.' : '그 모서리를 고르면 상대가 반대쪽 남은 모서리에 두어 두 위협을 만듭니다. 변 가운데를 살펴보세요.';
          return;
        }
        answered = true;
        if (firstAttempt) correct += 1;
        cell.textContent = lesson.turn;
        board.querySelectorAll('button').forEach(function (button) { button.disabled = true; });
        feedback.textContent = `정답. ${lesson.explanation}`;
        next.disabled = false;
        next.textContent = index === lessons.length - 1 ? '연습 결과 보기' : '다음 문제';
      });
      board.append(cell);
    });
  }
  next.addEventListener('click', function () {
    if (!answered) return;
    if (index < lessons.length - 1) { index += 1; draw(); board.querySelector('button:not(:disabled)').focus(); }
    else {
      status.textContent = '3문제 연습 완료';
      feedback.textContent = `첫 선택 정답 ${correct}/3 · 전체 선택 ${attempts}회. 틀린 문제는 즉시 승리, 차단, 포크 순서로 다시 살펴보세요. 이 결과는 실제 대국 승률을 뜻하지 않습니다.`;
      next.disabled = true;
      restart.focus();
    }
  });
  restart.addEventListener('click', function () { index = 0; correct = 0; attempts = 0; next.textContent = '다음 문제'; draw(); });
  draw();
})();
