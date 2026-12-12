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
