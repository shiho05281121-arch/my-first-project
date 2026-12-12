package com.example.taskboard.task;

import java.time.LocalDate;

/** APIが返すタスク1件の形（JSON）。 */
public record TaskResponse(
		Long id,
		String content,
		LocalDate dueDate,
		Priority priority,
		TaskStatus status,
		int position) {

	static TaskResponse from(Task task) {
		return new TaskResponse(
				task.getId(),
				task.getContent(),
				task.getDueDate(),
				task.getPriority(),
				task.getStatus(),
				task.getPosition());
	}
}
