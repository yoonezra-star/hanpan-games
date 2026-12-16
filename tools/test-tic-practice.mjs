import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

class Element {
  children = [];
  disabled = false;
  textContent = '';
  listeners = {};
  setAttribute() {}
  addEventListener(name, handler) { this.listeners[name] = handler; }
  append(child) { this.children.push(child); }
  replaceChildren() { this.children = []; }
  querySelectorAll() { return this.children; }
  querySelector() { return this.children.find(child => !child.disabled); }
  focus() {}
  click() { if (!this.disabled) this.listeners.click(); }
}
const source = fs.readFileSync('public/assets/tic-practice.js', 'utf8');
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function winningMoves(board, player) {
  return board.flatMap((value, index) => {
    if (value) return [];
    const next = board.slice(); next[index] = player;
    return lines.some(line => line.every(position => next[position] === player)) ? [index] : [];
  });
}
for (let symmetry = 0; symmetry < 8; symmetry += 1) {
  const elements = Object.fromEntries(['status','board','feedback','next','reset','retry'].map(key => [key, new Element()]));
  elements.retry.disabled = true;
  const root = { querySelector: selector => elements[selector.slice(6, -1)] };
  let calls = 0;
  const math = Object.create(Math);
  math.random = () => calls++ % 2 === 0 ? (Math.floor(symmetry / 2) + 0.1) / 4 : symmetry % 2 ? 0.1 : 0.9;
  vm.runInNewContext(source, { Math: math, document: { getElementById: () => root, createElement: () => new Element() } });
  function solve(makeError = false) {
    const cells = elements.board.children;
    const board = cells.map(cell => cell.textContent);
    const player = elements.status.textContent.includes('X 차례') ? 'X' : 'O';
    const answers = elements.status.textContent.includes('포크') ? [1,3,5,7] : elements.status.textContent.includes('차단') ? winningMoves(board, player === 'X' ? 'O' : 'X') : winningMoves(board, player);
    assert.ok(answers.length);
    if (makeError) {
      const wrong = cells.findIndex((cell, index) => !cell.disabled && !answers.includes(index));
      cells[wrong].click();
      assert.equal(elements.next.disabled, true);
    }
    cells[answers[0]].click();
    assert.equal(elements.next.disabled, false);
    assert.ok(elements.feedback.textContent.startsWith('정답.'));
    elements.next.click();
  }
  for (let question = 0; question < 5; question += 1) solve(question === 0);
  assert.ok(elements.feedback.textContent.includes('첫 선택 정답 4/5'));
  assert.equal(elements.retry.disabled, false);
  elements.retry.click();
  assert.ok(elements.status.textContent.startsWith('1/1'));
  solve();
  assert.ok(elements.feedback.textContent.includes('첫 선택 정답 1/1'));
  assert.equal(elements.retry.disabled, true);
  elements.reset.click();
  assert.ok(elements.status.textContent.startsWith('1/5'));
}
console.log('Passed: 8 symmetries, 5 questions, incorrect attempts, results, targeted retries, reset.');
