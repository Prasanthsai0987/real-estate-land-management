package com.somasai.landmgmt.repository;

import com.somasai.landmgmt.entity.Plot;
import com.somasai.landmgmt.entity.PlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PlotRepository extends JpaRepository<Plot, Long> {
    List<Plot> findByProjectIdOrderById(Long projectId);
    boolean existsByProjectIdAndPlotNumber(Long projectId, String plotNumber);
    long countByProjectId(Long projectId);
    long countByProjectIdAndStatus(Long projectId, PlotStatus status);
}
