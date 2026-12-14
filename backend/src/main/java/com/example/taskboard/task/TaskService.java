package com.example.taskboard.task;

import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class TaskService {

	// 列の順、次に列の中の順番。列は文字ではなく TaskStatus に書いた順で比べる
	private static final Comparator<Task> BOARD_ORDER = Comparator
			.comparing(Task::getStatus)
			.thenComparingInt(Task::getPosition)
			.thenComparing(Task::getId);

	private final TaskRepository repository;

	public TaskService(TaskRepository repository) {
		this.repository = repository;
	}

	public List<TaskResponse> findAll() {
		return repository.findAll().stream()
				.sorted(BOARD_ORDER)
				.map(TaskResponse::from)
				.toList();
	}

	public TaskResponse findById(Long id) {
		return repository.findById(id)
				.map(TaskResponse::from)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "タスクが見つかりません"));
	}

	/** タスクを、指定された列の一番下に登録する。 */
	@Transactional
	public TaskResponse create(TaskCreateRequest request) {
		int position = repository.findFirstByStatusOrderByPositionDesc(request.status())
				.map(last -> last.getPosition() + 1)
				.orElse(0);
		Task task = new Task(request.content(), request.dueDate(), request.priority(), request.status(), position);
		return TaskResponse.from(repository.save(task));
	}

}
