package com.somasai.landmgmt.repository;

import com.somasai.landmgmt.entity.SaleHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SaleHistoryRepository extends JpaRepository<SaleHistory, Long> {
    List<SaleHistory> findTop200ByOrderByChangedAtDesc();
    List<SaleHistory> findTop200ByProjectIdOrderByChangedAtDesc(Long projectId);
}
