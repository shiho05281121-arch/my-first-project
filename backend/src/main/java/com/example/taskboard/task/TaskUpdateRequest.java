package com.example.taskboard.task;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** タスクを編集するときに受け取る内容（JSON）。列と順番は変えない。dueDate が null なら期限を消す。 */
public record TaskUpdateRequest(
		@NotBlank @Size(max = 200) String content,
		LocalDate dueDate,
		@NotNull Priority priority) {

	public TaskUpdateRequest {
		// 登録のときと同じく、前後の空白（全角も）を取り除いてから確認する
		content = content == null ? null : content.strip();
	}
}
