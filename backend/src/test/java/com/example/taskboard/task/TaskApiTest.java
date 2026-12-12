package com.example.taskboard.task;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

// @Transactional により、テストで行ったデータの削除と追加は終了後にすべて元に戻る
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class TaskApiTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbc;

	@BeforeEach
	void emptyTable() {
		jdbc.update("DELETE FROM tasks");
	}

	private long insert(String content, String dueDate, String priority, String status, int position) {
		return jdbc.queryForObject(
				"INSERT INTO tasks (content, due_date, priority, status, position) "
						+ "VALUES (?, CAST(? AS DATE), ?, ?, ?) RETURNING id",
				Long.class, content, dueDate, priority, status, position);
	}

	@Test
	void 一覧は列の順と列の中の順番で返る() throws Exception {
		insert("完了のタスク", null, "LOW", "DONE", 0);
		insert("やることの2番目", null, "MEDIUM", "TODO", 1);
		insert("作業中のタスク", null, "MEDIUM", "IN_PROGRESS", 0);
		insert("やることの1番目", "2026-12-20", "HIGH", "TODO", 0);

		mockMvc.perform(get("/api/tasks"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.length()").value(4))
				.andExpect(jsonPath("$[0].content").value("やることの1番目"))
				.andExpect(jsonPath("$[1].content").value("やることの2番目"))
				.andExpect(jsonPath("$[2].content").value("作業中のタスク"))
				.andExpect(jsonPath("$[3].content").value("完了のタスク"));
	}

	@Test
	void タスクがなければ空の一覧が返る() throws Exception {
		mockMvc.perform(get("/api/tasks"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.length()").value(0));
	}

	@Test
	void 番号を指定すると1件が返る() throws Exception {
		long id = insert("牛乳を買う", "2026-12-20", "HIGH", "TODO", 0);

		mockMvc.perform(get("/api/tasks/{id}", id))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.id").value(id))
				.andExpect(jsonPath("$.content").value("牛乳を買う"))
				.andExpect(jsonPath("$.dueDate").value("2026-12-20"))
				.andExpect(jsonPath("$.priority").value("HIGH"))
				.andExpect(jsonPath("$.status").value("TODO"))
				.andExpect(jsonPath("$.position").value(0));
	}

	@Test
	void 存在しない番号は404になる() throws Exception {
		long id = insert("消すタスク", null, "LOW", "TODO", 0);
		jdbc.update("DELETE FROM tasks WHERE id = ?", id);

		mockMvc.perform(get("/api/tasks/{id}", id))
				.andExpect(status().isNotFound());
	}

}
