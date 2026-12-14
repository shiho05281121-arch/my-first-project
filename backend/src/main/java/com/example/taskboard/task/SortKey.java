package com.example.taskboard.task;

import java.time.LocalDate;
import java.util.Comparator;

/** 列の並び替えの種類（画面の「優先度順」「期限順」ボタン）。 */
public enum SortKey {
	PRIORITY,
	DUE_DATE;

	// 高、中、低の順（Priority に書いた順）
	private static final Comparator<Task> BY_PRIORITY = Comparator.comparing(Task::getPriority);

	// 期限の早い順。期限がないタスクは下
	private static final Comparator<Task> BY_DUE_DATE = Comparator
			.comparing(Task::getDueDate, Comparator.nullsLast(Comparator.<LocalDate>naturalOrder()));

	/** 同じ順位になったら、もう一方の項目で比べる。 */
	Comparator<Task> comparator() {
		return this == PRIORITY ? BY_PRIORITY.thenComparing(BY_DUE_DATE) : BY_DUE_DATE.thenComparing(BY_PRIORITY);
	}
}
