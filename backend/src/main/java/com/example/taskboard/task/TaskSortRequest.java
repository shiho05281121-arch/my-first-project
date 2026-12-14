package com.example.taskboard.task;

import jakarta.validation.constraints.NotNull;

/** 列を並び替えるときに受け取る内容。 */
public record TaskSortRequest(
		@NotNull TaskStatus status,
		@NotNull SortKey by) {
}
