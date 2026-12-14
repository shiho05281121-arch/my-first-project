package com.example.taskboard.task;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** tasks テーブルの1行。 */
@Entity
@Table(name = "tasks")
public class Task {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private String content;

	@Column(name = "due_date")
	private LocalDate dueDate;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Priority priority;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private TaskStatus status;

	@Column(nullable = false)
	private int position;

	/** JPA がデータベースから読み込むときに使う。 */
	protected Task() {
	}

	/** 新しく登録するタスクを作る。id はデータベースが付ける。 */
	public Task(String content, LocalDate dueDate, Priority priority, TaskStatus status, int position) {
		this.content = content;
		this.dueDate = dueDate;
		this.priority = priority;
		this.status = status;
		this.position = position;
	}

	/** 内容、期限、優先度を変える。 */
	void edit(String content, LocalDate dueDate, Priority priority) {
		this.content = content;
		this.dueDate = dueDate;
		this.priority = priority;
	}

	/** 列と、列の中の順番を変える。 */
	void place(TaskStatus status, int position) {
		this.status = status;
		this.position = position;
	}

	public Long getId() {
		return id;
	}

	public String getContent() {
		return content;
	}

	public LocalDate getDueDate() {
		return dueDate;
	}

	public Priority getPriority() {
		return priority;
	}

	public TaskStatus getStatus() {
		return status;
	}

	public int getPosition() {
		return position;
	}

}
