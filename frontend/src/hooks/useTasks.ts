import { useEffect, useState } from 'react';
import { createTask, deleteTask, fetchTasks, moveTask, sortColumn, updateTask } from '../api/tasks.ts';
import { moveInList } from '../moveInList.ts';
import type { NewTask, SortKey, Task, TaskStatus, TaskUpdate } from '../types.ts';

/** 最初の読み込みの状態。 */
export type LoadState = 'loading' | 'ready' | 'error';

/** タスク一覧の状態と、タスクの操作（サーバーへの保存を含む）。 */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [saveError, setSaveError] = useState('');

  // 画面を開いたときにタスクを取得する
  useEffect(() => {
    // 後片付けの後に届いた古い結果は使わない
    let ignore = false;
    fetchTasks()
      .then((loaded) => {
        if (!ignore) {
          setTasks(loaded);
          setLoadState('ready');
        }
      })
      .catch(() => {
        if (!ignore) {
          setLoadState('error');
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  // タスクを登録して、一覧に足す。成功したら true を返す
  async function addTask(newTask: NewTask) {
    try {
      const created = await createTask(newTask);
      // 新しいタスクは列の一番下なので、一覧の最後に足せばよい
      setTasks((current) => [...current, created]);
      setSaveError('');
      return true;
    } catch {
      setSaveError('タスクを保存できませんでした。しばらくしてからもう一度お試しください。');
      return false;
    }
  }

  // 保存に失敗したときは、画面をサーバーに保存されている状態に戻す
  async function showSaveFailure(message: string) {
    setSaveError(message);
    try {
      setTasks(await fetchTasks());
    } catch {
      // 取得もできないときは、画面はそのままにする（エラーメッセージは表示済み）
    }
  }

  // 編集した内容を保存する。成功したら true を返す
  async function saveTask(id: number, update: TaskUpdate) {
    try {
      const saved = await updateTask(id, update);
      setTasks((current) => current.map((t) => (t.id === id ? saved : t)));
      setSaveError('');
      return true;
    } catch {
      await showSaveFailure('タスクを保存できませんでした。しばらくしてからもう一度お試しください。');
      return false;
    }
  }

  async function removeTask(id: number) {
    try {
      await deleteTask(id);
      setTasks((current) => current.filter((t) => t.id !== id));
      setSaveError('');
    } catch {
      await showSaveFailure('タスクを削除できませんでした。しばらくしてからもう一度お試しください。');
    }
  }

  async function move(id: number, status: TaskStatus, position: number) {
    // 返事を待たずに画面を動かして、カードが一瞬元に戻らないようにする
    setTasks((current) => moveInList(current, id, status, position));
    try {
      setTasks(await moveTask(id, status, position));
      setSaveError('');
    } catch {
      await showSaveFailure('タスクの移動を保存できませんでした。しばらくしてからもう一度お試しください。');
    }
  }

  async function sort(status: TaskStatus, by: SortKey) {
    try {
      setTasks(await sortColumn(status, by));
      setSaveError('');
    } catch {
      await showSaveFailure('並び替えを保存できませんでした。しばらくしてからもう一度お試しください。');
    }
  }

  return { tasks, loadState, saveError, addTask, saveTask, removeTask, move, sort };
}
