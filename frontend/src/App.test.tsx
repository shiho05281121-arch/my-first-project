import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from './App.tsx';
import type { Task } from './types.ts';

const milk: Task = { id: 1, content: '牛乳を買う', dueDate: null, priority: 'MEDIUM', status: 'TODO', position: 0 };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

/** サーバーの代わり。呼ばれた順に、渡した返事を返す。 */
function stubServer(...responses: Response[]) {
  const fetchMock = vi.fn<typeof fetch>();
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce(response);
  }
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function column(title: string) {
  return within(screen.getByRole('heading', { name: title }).closest('section')!);
}

function sentBody(fetchMock: ReturnType<typeof stubServer>, call: number) {
  const body = fetchMock.mock.calls[call][1]?.body;
  if (typeof body !== 'string') {
    throw new Error('JSON の本文が送られていません');
  }
  return JSON.parse(body);
}

/** 読み込みが終わった画面を用意する。 */
async function renderLoaded(...responses: Response[]) {
  const fetchMock = stubServer(json([milk]), ...responses);
  render(<App />);
  await screen.findByText('牛乳を買う');
  return fetchMock;
}

describe('読み込み', () => {
  it('読み込み中は操作できない', () => {
    vi.stubGlobal('fetch', () => new Promise(() => {}));
    render(<App />);

    expect(screen.getByRole('status').textContent).toBe('読み込み中です…');
    expect(column('やること').getByRole('button', { name: '追加' }).matches(':disabled')).toBe(true);
    expect(column('やること').getByRole('button', { name: '優先度順' }).matches(':disabled')).toBe(true);
  });

  it('失敗したらエラー文を出し、操作できないままにする', async () => {
    stubServer(json({}, 500));
    render(<App />);

    expect((await screen.findByRole('alert')).textContent).toBe('エラーが出たので再度読み込んでください');
    expect(column('やること').getByRole('button', { name: '追加' }).matches(':disabled')).toBe(true);
    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('タスクの操作', () => {
  it('追加すると列に増え、入力欄が空になる', async () => {
    const fetchMock = await renderLoaded(json({ ...milk, id: 2, content: 'パンを買う', position: 1 }, 201));
    const input = column('やること').getByRole<HTMLInputElement>('textbox', { name: 'タスクの内容' });

    await userEvent.type(input, 'パンを買う{Enter}');

    expect(await column('やること').findByText('パンを買う')).toBeDefined();
    expect(input.value).toBe('');
    expect(sentBody(fetchMock, 1)).toEqual({ content: 'パンを買う', dueDate: null, priority: 'MEDIUM', status: 'TODO' });
  });

  it('空白だけの場合は追加しない', async () => {
    const fetchMock = await renderLoaded();

    await userEvent.type(column('やること').getByRole('textbox', { name: 'タスクの内容' }), '   {Enter}');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('保存に失敗したらエラー文を出し、入力した内容を残す', async () => {
    await renderLoaded(json({}, 500));
    const input = column('やること').getByRole<HTMLInputElement>('textbox', { name: 'タスクの内容' });

    await userEvent.type(input, 'パンを買う{Enter}');

    expect((await screen.findByRole('alert')).textContent).toContain('タスクを保存できませんでした');
    expect(input.value).toBe('パンを買う');
  });

  it('編集して保存できる', async () => {
    const fetchMock = await renderLoaded(json({ ...milk, content: '豆乳を買う' }));
    await userEvent.click(screen.getByRole('button', { name: '「牛乳を買う」を編集' }));
    const form = within(screen.getByRole('button', { name: '保存' }).closest('form')!);

    await userEvent.clear(form.getByRole('textbox'));
    await userEvent.type(form.getByRole('textbox'), '豆乳を買う{Enter}');

    expect(await screen.findByText('豆乳を買う')).toBeDefined();
    expect(sentBody(fetchMock, 1)).toEqual({ content: '豆乳を買う', dueDate: null, priority: 'MEDIUM' });
  });

  it('キャンセルすると元の表示に戻り、保存しない', async () => {
    const fetchMock = await renderLoaded();
    await userEvent.click(screen.getByRole('button', { name: '「牛乳を買う」を編集' }));

    await userEvent.click(screen.getByRole('button', { name: 'キャンセル' }));

    expect(screen.getByText('牛乳を買う')).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('削除の確認で OK を選ぶと削除する', async () => {
    await renderLoaded(new Response(null, { status: 204 }));
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    await userEvent.click(screen.getByRole('button', { name: '「牛乳を買う」を削除' }));

    expect(screen.queryByText('牛乳を買う')).toBeNull();
  });

  it('削除の確認でキャンセルを選ぶと削除しない', async () => {
    const fetchMock = await renderLoaded();
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    await userEvent.click(screen.getByRole('button', { name: '「牛乳を買う」を削除' }));

    expect(screen.getByText('牛乳を買う')).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('並び替えは、列と種類を送る', async () => {
    const fetchMock = await renderLoaded(json([milk]));

    await userEvent.click(column('やること').getByRole('button', { name: '期限順' }));

    expect(fetchMock.mock.calls[1][0]).toBe('/api/tasks/sort');
    expect(sentBody(fetchMock, 1)).toEqual({ status: 'TODO', by: 'DUE_DATE' });
  });
});
