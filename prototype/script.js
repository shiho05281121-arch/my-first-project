// 画面モック用。データはメモリ上だけで、再読み込みするとサンプルに戻る。

const lists = document.querySelectorAll('.task-list');
const errorMessage = document.getElementById('error-message');
let draggedCard = null;

// 今日から offset 日ずれた日付を「2026-12-09」の形で返す
function dateFromToday(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function createButton(text, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = text;
  button.addEventListener('click', onClick);
  return button;
}

// 通常表示
function showCard(card) {
  const body = document.createElement('div');
  body.className = 'card-body';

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
  card.classList.toggle('overdue', due !== '' && due < dateFromToday(0));
  card.classList.remove('editing');

  const editButton = createButton('編集', 'edit-button', () => editCard(card));
  const deleteButton = createButton('×', 'delete-button', () => {
    if (!confirm(`このタスクを削除しますか？\n「${card.dataset.text}」`)) return;
    card.remove();
  });
  deleteButton.setAttribute('aria-label', '削除');

  card.draggable = true;
  card.replaceChildren(body, editButton, deleteButton);
}

// 編集中表示
function editCard(card) {
  const form = document.createElement('form');
  form.className = 'edit-form';

  const textInput = document.createElement('input');
  textInput.type = 'text';
  textInput.value = card.dataset.text;
  textInput.setAttribute('aria-label', 'タスクの内容');

  const dueInput = document.createElement('input');
  dueInput.type = 'date';
  dueInput.value = card.dataset.due;
  dueInput.setAttribute('aria-label', '期限');

  const saveButton = document.createElement('button');
  saveButton.type = 'submit';
  saveButton.textContent = '保存';

  const cancelButton = createButton('キャンセル', 'cancel-button', () => showCard(card));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = textInput.value.trim();
    if (text === '') return; // 内容が空なら保存しない
    card.dataset.text = text;
    card.dataset.due = dueInput.value;
    showCard(card);
  });

  form.append(textInput, dueInput, saveButton, cancelButton);
  card.draggable = false; // 編集中はドラッグできない
  card.classList.add('editing');
  card.replaceChildren(form);
  textInput.focus();
}

function createCard(text, due) {
  const card = document.createElement('li');
  card.className = 'card';
  card.dataset.text = text;
  card.dataset.due = due;

  card.addEventListener('dragstart', (event) => {
    draggedCard = card;
    event.dataTransfer.setData('text/plain', card.dataset.text);
    // 描画後に薄くする（ドラッグ画像まで薄くならないように）
    setTimeout(() => card.classList.add('dragging'), 0);
  });
  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
    draggedCard = null;
  });

  showCard(card);
  return card;
}

// 各列に追加・ドラッグの動きをつける
document.querySelectorAll('.column').forEach((column) => {
  const form = column.querySelector('.add-form');
  const input = form.querySelector('input[type="text"]');
  const dueInput = form.querySelector('input[type="date"]');
  const list = column.querySelector('.task-list');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text === '') return;
    list.appendChild(createCard(text, dueInput.value)); // 列の一番下に追加
    form.reset();
  });

  column.addEventListener('dragover', (event) => {
    if (!draggedCard) return;
    event.preventDefault();
    const next = Array.from(list.querySelectorAll('.card')).find((card) => {
      if (card === draggedCard) return false;
      const box = card.getBoundingClientRect();
      return event.clientY < box.top + box.height / 2;
    });
    list.insertBefore(draggedCard, next || null);
  });
  column.addEventListener('drop', (event) => {
    if (draggedCard) event.preventDefault();
  });
});

// サンプルデータ（期限切れ・期限なし・長文・完了列の過去期限を含む）
const samples = [
  [
    ['買い物に行く', dateFromToday(1)],
    ['請求書を送る（期限切れの例）', dateFromToday(-3)],
    ['メモだけのタスク（期限なし）', ''],
  ],
  [
    ['企画書を書く', dateFromToday(5)],
    ['とても長いタスクの内容がカードの中で折り返して表示されることを確認するためのサンプルです', dateFromToday(-1)],
  ],
  [
    ['部屋の掃除（完了列は期限が過ぎても赤くならない）', dateFromToday(-7)],
  ],
];
samples.forEach((tasks, i) => {
  tasks.forEach(([text, due]) => lists[i].appendChild(createCard(text, due)));
});

// モック専用：エラー表示の見た目を確認するボタン
document.getElementById('show-error').addEventListener('click', () => {
  errorMessage.textContent = 'サーバーと通信できませんでした。しばらくしてからもう一度お試しください。';
  errorMessage.hidden = false;
  setTimeout(() => { errorMessage.hidden = true; }, 4000);
});
