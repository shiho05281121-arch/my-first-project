package com.example.taskboard.task;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import com.example.taskboard.TestcontainersConfiguration;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

// テスト専用のデータベースを使う。テストに @Transactional は付けない
// （付けると、アプリ側の保存漏れがあってもテストが成功してしまうため）
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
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
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.status").value(404))
				.andExpect(jsonPath("$.detail").value("タスクが見つかりません（id=" + id + "）"));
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

	private ResultActions move(long id, String status, int position) throws Exception {
		return mockMvc.perform(put("/api/tasks/{id}/position", id).contentType(MediaType.APPLICATION_JSON)
				.content("{\"status\": \"" + status + "\", \"position\": " + position + "}"));
	}

	private ResultActions sort(String status, String by) throws Exception {
		return mockMvc.perform(post("/api/tasks/sort").contentType(MediaType.APPLICATION_JSON)
				.content("{\"status\": \"" + status + "\", \"by\": \"" + by + "\"}"));
	}

	// 一覧を取得して、列、内容、順番を上から確認する（「TODO:あ:0」の形）
	private void assertBoard(String... expected) throws Exception {
		String json = mockMvc.perform(get("/api/tasks")).andReturn().getResponse()
				.getContentAsString(StandardCharsets.UTF_8);
		List<Map<String, Object>> tasks = JsonPath.read(json, "$");
		assertEquals(List.of(expected), tasks.stream()
				.map(t -> t.get("status") + ":" + t.get("content") + ":" + t.get("position"))
				.toList());
	}

	@Test
	void タスクを削除すると残りの順番が詰まる() throws Exception {
		insert("あ", null, "MEDIUM", "TODO", 0);
		long id = insert("い", null, "MEDIUM", "TODO", 1);
		insert("う", null, "MEDIUM", "TODO", 2);

		mockMvc.perform(delete("/api/tasks/{id}", id)).andExpect(status().isNoContent());

		assertBoard("TODO:あ:0", "TODO:う:1");
		mockMvc.perform(delete("/api/tasks/{id}", id)).andExpect(status().isNotFound());
	}

	@Test
	void 別の列の指定した位置へ移せる() throws Exception {
		long id = insert("あ", null, "MEDIUM", "TODO", 0);
		insert("い", null, "MEDIUM", "TODO", 1);
		insert("か", null, "MEDIUM", "DONE", 0);
		insert("き", null, "MEDIUM", "DONE", 1);

		move(id, "DONE", 1).andExpect(status().isOk());

		assertBoard("TODO:い:0", "DONE:か:0", "DONE:あ:1", "DONE:き:2");
	}

	@Test
	void 同じ列の中で順番を変えられる() throws Exception {
		long id = insert("あ", null, "MEDIUM", "TODO", 0);
		insert("い", null, "MEDIUM", "TODO", 1);
		insert("う", null, "MEDIUM", "TODO", 2);

		move(id, "TODO", 2).andExpect(status().isOk());
		assertBoard("TODO:い:0", "TODO:う:1", "TODO:あ:2");

		move(id, "TODO", 0).andExpect(status().isOk());
		assertBoard("TODO:あ:0", "TODO:い:1", "TODO:う:2");
	}

	@Test
	void 大きすぎる位置は一番下になる() throws Exception {
		long id = insert("あ", null, "MEDIUM", "TODO", 0);
		insert("か", null, "MEDIUM", "IN_PROGRESS", 0);

		move(id, "IN_PROGRESS", 99).andExpect(status().isOk());

		assertBoard("IN_PROGRESS:か:0", "IN_PROGRESS:あ:1");
	}

	@Test
	void 移動の内容に問題があると受け付けない() throws Exception {
		long id = insert("あ", null, "MEDIUM", "TODO", 0);

		move(id, "UNKNOWN", 0).andExpect(status().isBadRequest());
		move(id, "DONE", -1).andExpect(status().isBadRequest());
		move(id + 1000, "DONE", 0).andExpect(status().isNotFound());

		assertBoard("TODO:あ:0");
	}

	@Test
	void 優先度順は同じ優先度なら期限の早い順になる() throws Exception {
		insert("低", "2026-12-01", "LOW", "TODO", 0);
		insert("高の期限なし", null, "HIGH", "TODO", 1);
		insert("中", null, "MEDIUM", "TODO", 2);
		insert("高の期限あり", "2026-12-20", "HIGH", "TODO", 3);
		insert("他の列の低", null, "LOW", "DONE", 0);
		insert("他の列の高", null, "HIGH", "DONE", 1);

		sort("TODO", "PRIORITY").andExpect(status().isOk());

		assertBoard("TODO:高の期限あり:0", "TODO:高の期限なし:1", "TODO:中:2", "TODO:低:3",
				"DONE:他の列の低:0", "DONE:他の列の高:1");
	}

	@Test
	void 期限順は期限なしが下で同じ期限なら優先度順になる() throws Exception {
		insert("期限なし1", null, "MEDIUM", "TODO", 0);
		insert("20日の低", "2026-12-20", "LOW", "TODO", 1);
		insert("期限なし2", null, "MEDIUM", "TODO", 2);
		insert("20日の高", "2026-12-20", "HIGH", "TODO", 3);
		insert("10日", "2026-12-10", "LOW", "TODO", 4);

		sort("TODO", "DUE_DATE").andExpect(status().isOk());

		// 「期限なし1」と「期限なし2」は同じ順位なので、元の順番のまま
		assertBoard("TODO:10日:0", "TODO:20日の高:1", "TODO:20日の低:2", "TODO:期限なし1:3", "TODO:期限なし2:4");
	}

	@Test
	void 並び替えの内容に問題があると400になる() throws Exception {
		sort("TODO", "UNKNOWN").andExpect(status().isBadRequest());
		sort("UNKNOWN", "PRIORITY").andExpect(status().isBadRequest());
	}

	@Test
	void データベースも200文字を超える内容を受け付けない() {
		assertThrows(DataIntegrityViolationException.class,
				() -> insert("あ".repeat(201), null, "LOW", "TODO", 0));
	}

	// 型の違う値は読み替えずに、400にする（機能一覧のB-07）
	@ParameterizedTest
	@ValueSource(strings = {
			"{\"content\": \"追加\", \"status\": 0}",
			"{\"content\": \"追加\", \"status\": \"TODO\", \"priority\": 0}",
			"{\"content\": 123, \"status\": \"TODO\"}",
			"{\"content\": \"追加\", \"status\": \"TODO\", \"dueDate\": \"2026-12-31T00:00:00\"}",
			"{\"content\": \"追加\", \"status\": \"TODO\", \"dueDate\": 20261231}",
			"{\"content\": \"追加\", \"status\": \"TODO\", \"dueDate\": [2026, 12, 31]}" })
	void 登録で型の違う値は読み替えずに400になる(String json) throws Exception {
		postTask(json).andExpect(status().isBadRequest());

		assertEquals(0, countTasks());
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"{\"status\": 0, \"position\": 0}",
			"{\"status\": \"DONE\", \"position\": 1.5}",
			"{\"status\": \"DONE\", \"position\": \"1\"}",
			"{\"status\": \"DONE\", \"position\": true}" })
	void 移動で型の違う値は読み替えずに400になる(String json) throws Exception {
		long id = insert("あ", null, "MEDIUM", "TODO", 0);

		mockMvc.perform(put("/api/tasks/{id}/position", id).contentType(MediaType.APPLICATION_JSON).content(json))
				.andExpect(status().isBadRequest());

		assertBoard("TODO:あ:0");
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"{\"status\": \"TODO\", \"by\": 0}",
			"{\"status\": 0, \"by\": \"DUE_DATE\"}" })
	void 並び替えで型の違う値は読み替えずに400になる(String json) throws Exception {
		mockMvc.perform(post("/api/tasks/sort").contentType(MediaType.APPLICATION_JSON).content(json))
				.andExpect(status().isBadRequest());
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"{\"content\": \"後\", \"priority\": 0}",
			"{\"content\": 123, \"priority\": \"LOW\"}",
			"{\"content\": \"後\", \"priority\": \"LOW\", \"dueDate\": \"2026-12-31T00:00:00\"}",
			"{\"content\": \"後\", \"priority\": \"LOW\", \"dueDate\": 20261231}" })
	void 編集で型の違う値は読み替えずに400になる(String json) throws Exception {
		long id = insert("前", null, "LOW", "TODO", 0);

		update(id, json).andExpect(status().isBadRequest());

		mockMvc.perform(get("/api/tasks/{id}", id))
				.andExpect(jsonPath("$.content").value("前"));
	}

	private ResultActions update(long id, String json) throws Exception {
		return mockMvc.perform(put("/api/tasks/{id}", id).contentType(MediaType.APPLICATION_JSON).content(json));
	}

	@Test
	void 内容と期限と優先度を変えられ列と順番は変わらない() throws Exception {
		long id = insert("前", "2026-12-20", "LOW", "IN_PROGRESS", 2);

		update(id, """
				{"content": "　後 ", "dueDate": "2026-12-31", "priority": "HIGH"}
				""")
				.andExpect(status().isOk());

		mockMvc.perform(get("/api/tasks/{id}", id))
				.andExpect(jsonPath("$.content").value("後"))
				.andExpect(jsonPath("$.dueDate").value("2026-12-31"))
				.andExpect(jsonPath("$.priority").value("HIGH"))
				.andExpect(jsonPath("$.status").value("IN_PROGRESS"))
				.andExpect(jsonPath("$.position").value(2));
	}

	@Test
	void 期限を空にすると期限が消える() throws Exception {
		long id = insert("あ", "2026-12-20", "LOW", "TODO", 0);

		update(id, """
				{"content": "あ", "dueDate": null, "priority": "LOW"}
				""")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.dueDate").isEmpty());
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"{\"content\": \" 　 \", \"priority\": \"LOW\"}",
			"{\"priority\": \"LOW\"}",
			"{\"content\": \"後\"}",
			"{\"content\": \"後\", \"priority\": \"UNKNOWN\"}" })
	void 編集の内容に問題があると400になり変わらない(String json) throws Exception {
		long id = insert("前", null, "LOW", "TODO", 0);

		update(id, json).andExpect(status().isBadRequest());

		mockMvc.perform(get("/api/tasks/{id}", id))
				.andExpect(jsonPath("$.content").value("前"));
	}

	@Test
	void 存在しないタスクの編集は404になる() throws Exception {
		update(-1, """
				{"content": "後", "priority": "LOW"}
				""")
				.andExpect(status().isNotFound());
	}

}
