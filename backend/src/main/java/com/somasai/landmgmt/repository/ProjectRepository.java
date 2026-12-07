package com.somasai.landmgmt.repository;

import com.somasai.landmgmt.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByPublishedTrueOrderByIdDesc();
    List<Project> findAllByOrderByIdDesc();
}
