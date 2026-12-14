package com.example.taskboard.task;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** タスクのAPI。 */
@RestController
@RequestMapping("/api/tasks")
public class TaskController {

	private final TaskService service;

	public TaskController(TaskService service) {
		this.service = service;
	}

	@GetMapping
	public List<TaskResponse> list() {
		return service.findAll();
	}

	@GetMapping("/{id}")
	public TaskResponse get(@PathVariable Long id) {
		return service.findById(id);
	}

	@PostMapping
	public ResponseEntity<TaskResponse> create(@Valid @RequestBody TaskCreateRequest request) {
		TaskResponse created = service.create(request);
		return ResponseEntity.created(URI.create("/api/tasks/" + created.id())).body(created);
	}

}
