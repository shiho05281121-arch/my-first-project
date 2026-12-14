package com.example.taskboard.task;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

/** tasks テーブルを読み書きする窓口。findAll や findById は Spring Data JPA が用意してくれる。 */
public interface TaskRepository extends JpaRepository<Task, Long> {

	/** 指定した列の、一番下にあるタスクを探す。 */
	Optional<Task> findFirstByStatusOrderByPositionDesc(TaskStatus status);

	/** 指定した列のタスクを、上から順に取り出す。 */
	List<Task> findByStatusOrderByPositionAscIdAsc(TaskStatus status);

}
