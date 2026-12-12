// 保存するときに使う名前
const STORAGE_KEY = 'task-board';

// 画面にある3つの列の「タスク一覧」
const lists = document.querySelectorAll('.task-list');

// いまマウスでつかんでいるカード
let draggedCard = null;

// 優先度の表示名と、並び替えるときの順番（小さいほど上）
const PRIORITIES = {
  high: { label: '高', rank: 0 },
  medium: { label: '中', rank: 1 },
  low: { label: '低', rank: 2 },
};
const DEFAULT_PRIORITY = 'medium';

// 優先度を選ぶ欄を作る（編集用）
function createPrioritySelect(value) {
  const select = document.createElement('select');
  Object.entries(PRIORITIES).forEach(([key, { label }]) => {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = label;
    option.selected = key === value;
    select.appendChild(option);
  });
  return select;
}

// 今の画面の内容をブラウザに保存する
function saveTasks() {
  const data = Array.from(lists, (list) =>
    Array.from(list.querySelectorAll('.card'), (card) => ({
      text: card.dataset.text,
      due: card.dataset.due,
      priority: card.dataset.priority,
    }))
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// 今日の日付を「2026-01-31」の形で返す
function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// ボタンを1つ作る
function createButton(text, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = text;
  button.addEventListener('click', onClick);
  return button;
}

// カードのふだんの表示（内容・期限・編集・×）
function showCard(card) {
  const body = document.createElement('div');
  body.className = 'card-body';

  // 優先度の目印（高・中・低）
  const priority = card.dataset.priority;
  const badge = document.createElement('span');
  badge.className = `priority priority-${priority}`;
  badge.textContent = PRIORITIES[priority].label;
  badge.title = `優先度: ${PRIORITIES[priority].label}`;
  body.appendChild(badge);

  const label = document.createElement('span');
  label.textContent = card.dataset.text;
  body.appendChild(label);

  const due = card.dataset.due;
  if (due) {
    const dueLabel = document.createElement('small');
    dueLabel.className = 'due';
    dueLabel.textContent = `期限: ${due.replaceAll('-', '/')}`;
    body.appendChild(dueLabel);
  }
  // 期限の日を過ぎていたら目印をつける
  card.classList.toggle('overdue', due !== '' && due < getToday());

  const editButton = createButton('編集', 'edit-button', () => editCard(card));
  const deleteButton = createButton('×', 'delete-button', () => {
    // 消す前に確認する。「キャンセル」なら何もしない
    if (!confirm(`このタスクを削除しますか？\n「${card.dataset.text}」`)) return;
    card.remove();
    saveTasks();
  });
  deleteButton.setAttribute('aria-label', '削除');

  card.draggable = true; // マウスでつかめるようにする
  card.replaceChildren(body, editButton, deleteButton);
}

// カードを編集用の表示に切り替える
function editCard(card) {
  const form = document.createElement('form');
  form.className = 'edit-form';

  const textInput = document.createElement('input');
  textInput.type = 'text';
  textInput.value = card.dataset.text;
  textInput.required = true;
  textInput.setAttribute('aria-label', 'タスクの内容');

  const dueInput = document.createElement('input');
  dueInput.type = 'date';
  dueInput.value = card.dataset.due;
  dueInput.setAttribute('aria-label', '期限');

  const prioritySelect = createPrioritySelect(card.dataset.priority);
  prioritySelect.setAttribute('aria-label', '優先度');

  const saveButton = document.createElement('button');
  saveButton.type = 'submit';
  saveButton.textContent = '保存';

  const cancelButton = createButton('キャンセル', 'cancel-button', () => showCard(card));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = textInput.value.trim();
    if (text === '') return; // 空っぽでは保存しない

    card.dataset.text = text;
    card.dataset.due = dueInput.value;
    card.dataset.priority = prioritySelect.value;
    showCard(card);
    saveTasks();
  });

  form.append(textInput, dueInput, prioritySelect, saveButton, cancelButton);
  card.draggable = false; // 編集中は動かさない（文字を選択できるようにする）
  card.replaceChildren(form);
  textInput.focus();
}

// カードを1枚作る
function createCard(text, due, priority) {
  const card = document.createElement('li');
  card.className = 'card';
  card.dataset.text = text;
  card.dataset.due = due;
  // 優先度がない（優先度を追加する前に保存した）タスクは「中」にする
  card.dataset.priority = PRIORITIES[priority] ? priority : DEFAULT_PRIORITY;

  // つかんだとき
  card.addEventListener('dragstart', (event) => {
    draggedCard = card;
    event.dataTransfer.setData('text/plain', card.dataset.text);
  });

  // 手を離したとき
  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
    draggedCard = null;
    saveTasks(); // 移動した後の並び順を保存する
  });

  showCard(card);
  return card;
}

// 3つの列それぞれに、追加と移動の動きをつける
document.querySelectorAll('.column').forEach((column) => {
  const form = column.querySelector('.add-form');
  const input = form.querySelector('input[type="text"]');
  const dueInput = form.querySelector('input[type="date"]');
  const prioritySelect = form.querySelector('select');
  const list = column.querySelector('.task-list');

  // 「追加」ボタンを押すか、Enterキーを押したとき
  form.addEventListener('submit', (event) => {
    event.preventDefault(); // 画面が再読み込みされないようにする

    const text = input.value.trim();
    if (text === '') return; // 空っぽなら何もしない

    list.appendChild(createCard(text, dueInput.value, prioritySelect.value));
    saveTasks();

    form.reset(); // 入力欄を空に戻す
  });

  // カードをつかんで列の上を動かしている間、マウスの位置に合わせて並べ替える
  column.addEventListener('dragover', (event) => {
    if (!draggedCard) return;
    event.preventDefault();
    draggedCard.classList.add('dragging');

    // マウスより下にある最初のカードを探す（カードの真ん中の高さで判断する）
    const nextCard = Array.from(list.querySelectorAll('.card')).find((card) => {
      if (card === draggedCard) return false;
      const box = card.getBoundingClientRect();
      return event.clientY < box.top + box.height / 2;
    });

    // そのカードの手前に入れる。見つからなければ一番下に入れる
    list.insertBefore(draggedCard, nextCard || null);
  });

  // 手を離したとき、ブラウザが別の動きをしないようにする
  column.addEventListener('drop', (event) => {
    if (draggedCard) event.preventDefault();
  });
});

// 画面を開いたとき、保存しておいたタスクを並べ直す
const savedData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
savedData.forEach((tasks, index) => {
  tasks.forEach((task) => {
    // 期限を追加する前に保存したタスクは、文字だけになっている
    const { text, due, priority } = typeof task === 'string' ? { text: task, due: '' } : task;
    lists[index].appendChild(createCard(text, due || '', priority));
  });
});

// 並び替えの比べ方
// 優先度：高 → 中 → 低
function compareByPriority(a, b) {
  return PRIORITIES[a.dataset.priority].rank - PRIORITIES[b.dataset.priority].rank;
}

// 期限：早い日付が上。期限がないものは一番下
function compareByDue(a, b) {
  const dueA = a.dataset.due;
  const dueB = b.dataset.due;
  if (dueA === dueB) return 0;
  if (dueA === '') return 1;
  if (dueB === '') return -1;
  return dueA < dueB ? -1 : 1;
}

// 1つの列の中で並び替えて、その順番を保存する
// （1つ目の比べ方で同じなら2つ目で比べる。それでも同じなら今の順番のまま）
function sortList(list, first, second) {
  const cards = Array.from(list.querySelectorAll('.card'));
  cards.sort((a, b) => first(a, b) || second(a, b));
  cards.forEach((card) => list.appendChild(card));
  saveTasks();
}

// 各列の「優先度順」「期限順」ボタンは、その列の中だけを並び替える
document.querySelectorAll('.column').forEach((column) => {
  const list = column.querySelector('.task-list');
  column.querySelector('.sort-priority').addEventListener('click', () => {
    sortList(list, compareByPriority, compareByDue);
  });
  column.querySelector('.sort-due').addEventListener('click', () => {
    sortList(list, compareByDue, compareByPriority);
  });
});
