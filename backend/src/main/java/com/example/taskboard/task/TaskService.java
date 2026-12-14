package com.example.taskboard.task;

import java.util.ArrayList;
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
		return TaskResponse.from(getTask(id));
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

	/** タスクの内容、期限、優先度を変える。変更はトランザクションの終わりに保存される。 */
	@Transactional
	public TaskResponse update(Long id, TaskUpdateRequest request) {
		Task task = getTask(id);
		task.edit(request.content(), request.dueDate(), request.priority());
		return TaskResponse.from(task);
	}

	/** タスクを削除して、残ったタスクの順番を詰める。 */
	@Transactional
	public void delete(Long id) {
		Task task = getTask(id);
		List<Task> column = column(task.getStatus());
		column.remove(task);
		repository.delete(task);
		renumber(column, task.getStatus());
	}

	/** タスクを、指定された列の指定された位置に移す。移した後のすべてのタスクを返す。 */
	@Transactional
	public List<TaskResponse> move(Long id, TaskMoveRequest request) {
		Task task = getTask(id);
		TaskStatus from = task.getStatus();
		TaskStatus to = request.status();

		List<Task> target = column(to);
		target.remove(task);
		// 位置が列の枚数より大きいときは、一番下に置く
		target.add(Math.min(request.position(), target.size()), task);
		if (from != to) {
			List<Task> source = column(from);
			source.remove(task);
			renumber(source, from);
		}
		renumber(target, to);
		return findAll();
	}

	/** 1つの列だけを並び替えて保存する。並び替えた後のすべてのタスクを返す。 */
	@Transactional
	public List<TaskResponse> sort(TaskSortRequest request) {
		List<Task> column = column(request.status());
		// sort は順位が同じものの順番を変えないので、並び替える前の順番が残る
		column.sort(request.by().comparator());
		renumber(column, request.status());
		return findAll();
	}

	private Task getTask(Long id) {
		return repository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "タスクが見つかりません"));
	}

	private List<Task> column(TaskStatus status) {
		return new ArrayList<>(repository.findByStatusOrderByPositionAscIdAsc(status));
	}

	// 上から 0, 1, 2 ... と順番を振り直す。変更はトランザクションの終わりに保存される
	private void renumber(List<Task> tasks, TaskStatus status) {
		for (int i = 0; i < tasks.size(); i++) {
			tasks.get(i).place(status, i);
		}
	}

}
