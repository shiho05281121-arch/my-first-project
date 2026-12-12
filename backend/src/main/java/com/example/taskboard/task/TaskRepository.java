package com.example.taskboard.task;

import org.springframework.data.jpa.repository.JpaRepository;

/** tasks テーブルを読み書きする窓口。findAll や findById は Spring Data JPA が用意してくれる。 */
public interface TaskRepository extends JpaRepository<Task, Long> {
}
