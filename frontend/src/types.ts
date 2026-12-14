// バックエンドのAPIとやり取りするデータの形（backend の TaskResponse、TaskCreateRequest と同じ）

export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

/** 保存してあるタスク1件。 */
export interface Task {
  id: number;
  content: string;
  dueDate: string | null; // 「2026-12-20」の形。期限がなければ null
  priority: Priority;
  status: TaskStatus;
  position: number;
}

/** 新しく登録するときに送る内容。id と position はサーバーが決める。 */
export type NewTask = Pick<Task, 'content' | 'dueDate' | 'priority' | 'status'>;

/** 列の並び替えの種類（backend の SortKey と同じ）。 */
export type SortKey = 'PRIORITY' | 'DUE_DATE';
