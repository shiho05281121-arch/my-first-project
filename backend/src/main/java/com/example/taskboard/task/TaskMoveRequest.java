package com.example.taskboard.task;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

/** タスクを移すときに受け取る内容。position は移動先の列の上から数えた位置（一番上が0）。 */
public record TaskMoveRequest(
		@NotNull TaskStatus status,
		@NotNull @PositiveOrZero Integer position) {
}
