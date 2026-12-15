import type { Priority } from './types.ts';

/** 選択欄の値（文字列）を優先度にする。知らない値は「中」にする。 */
export function toPriority(value: string): Priority {
  return value === 'HIGH' || value === 'LOW' ? value : 'MEDIUM';
}
