import { describe, expect, it } from 'vitest';
import { moveInList } from './moveInList.ts';
import type { Task, TaskStatus } from './types.ts';

function task(id: number, status: TaskStatus): Task {
  return { id, content: `タスク${id}`, dueDate: null, priority: 'MEDIUM', status, position: 0 };
}

const tasks = [task(1, 'TODO'), task(2, 'TODO'), task(3, 'DONE')];

function idsIn(list: Task[], status: TaskStatus) {
  return list.filter((t) => t.status === status).map((t) => t.id);
}

describe('moveInList', () => {
  it('別の列の指定した位置に移し、元の一覧は変えない', () => {
    const moved = moveInList(tasks, 1, 'DONE', 0);

    expect(idsIn(moved, 'TODO')).toEqual([2]);
    expect(idsIn(moved, 'DONE')).toEqual([1, 3]);
    expect(idsIn(tasks, 'TODO')).toEqual([1, 2]);
  });

  it('同じ列の中で順番を変える', () => {
    expect(idsIn(moveInList(tasks, 1, 'TODO', 1), 'TODO')).toEqual([2, 1]);
  });

  it('ないタスクを指定したら何も変えない', () => {
    expect(moveInList(tasks, 99, 'DONE', 0)).toBe(tasks);
  });
});
