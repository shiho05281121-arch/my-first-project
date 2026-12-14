package com.example.taskboard.task;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** タスクを登録するときに受け取る内容（JSON）。id と position はサーバーが決めるので受け取らない。 */
public record TaskCreateRequest(
		@NotBlank @Size(max = 200) String content,
		LocalDate dueDate,
		Priority priority,
		@NotNull TaskStatus status) {

	public TaskCreateRequest {
		// 前後の空白を取り除いてから確認する。strip は全角の空白も取り除く
		content = content == null ? null : content.strip();
		// 優先度を選ばなければ「中」
		priority = priority == null ? Priority.MEDIUM : priority;
	}
}
