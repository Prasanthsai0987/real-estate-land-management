package com.somasai.landmgmt.repository;

import com.somasai.landmgmt.entity.Enquiry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findTop200ByOrderByCreatedAtDesc();
}
