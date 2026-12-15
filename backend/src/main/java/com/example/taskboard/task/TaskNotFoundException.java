package com.example.taskboard.task;

/** 指定された番号のタスクがないことを表す。HTTP の応答への変換は TaskExceptionHandler が行う。 */
public class TaskNotFoundException extends RuntimeException {

	private static final long serialVersionUID = 1L;

	public TaskNotFoundException(Long id) {
		super("タスクが見つかりません（id=" + id + "）");
	}

}
