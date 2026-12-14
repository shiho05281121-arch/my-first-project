package com.example.taskboard.task;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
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

	private ResultActions postTask(String json) throws Exception {
		return mockMvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content(json));
	}

	private int countTasks() {
		return jdbc.queryForObject("SELECT COUNT(*) FROM tasks", Integer.class);
	}

	@Test
	void タスクを登録すると201が返り保存される() throws Exception {
		postTask("""
				{"content": "　牛乳を買う ", "dueDate": "2026-12-20", "priority": "HIGH", "status": "TODO"}
				""")
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.id").isNumber())
				.andExpect(jsonPath("$.content").value("牛乳を買う"))
				.andExpect(jsonPath("$.dueDate").value("2026-12-20"))
				.andExpect(jsonPath("$.priority").value("HIGH"))
				.andExpect(jsonPath("$.status").value("TODO"))
				.andExpect(jsonPath("$.position").value(0));

		mockMvc.perform(get("/api/tasks"))
				.andExpect(jsonPath("$.length()").value(1))
				.andExpect(jsonPath("$[0].content").value("牛乳を買う"));
	}

	@Test
	void 登録したタスクは指定した列の一番下になる() throws Exception {
		insert("やること", null, "MEDIUM", "TODO", 3);
		insert("完了", null, "MEDIUM", "DONE", 7);

		postTask("""
				{"content": "追加", "status": "TODO"}
				""")
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.position").value(4));
	}

	@Test
	void 期限と優先度を省略すると期限なしで中になる() throws Exception {
		postTask("""
				{"content": "追加", "status": "IN_PROGRESS"}
				""")
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.dueDate").isEmpty())
				.andExpect(jsonPath("$.priority").value("MEDIUM"));
	}

	@Test
	void 内容は200文字まで登録できる() throws Exception {
		postTask("{\"content\": \"" + "あ".repeat(200) + "\", \"status\": \"TODO\"}")
				.andExpect(status().isCreated());
		postTask("{\"content\": \"" + "あ".repeat(201) + "\", \"status\": \"TODO\"}")
				.andExpect(status().isBadRequest());

		assertEquals(1, countTasks());
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"{\"status\": \"TODO\"}",
			"{\"content\": \"\", \"status\": \"TODO\"}",
			"{\"content\": \" 　 \", \"status\": \"TODO\"}",
			"{\"content\": \"追加\"}",
			"{\"content\": \"追加\", \"status\": \"UNKNOWN\"}",
			"{\"content\": \"追加\", \"status\": \"TODO\", \"priority\": \"UNKNOWN\"}",
			"{\"content\": \"追加\", \"status\": \"TODO\", \"dueDate\": \"2026-02-30\"}" })
	void 内容に問題があると400になり保存されない(String json) throws Exception {
		postTask(json).andExpect(status().isBadRequest());

		assertEquals(0, countTasks());
	}

}
