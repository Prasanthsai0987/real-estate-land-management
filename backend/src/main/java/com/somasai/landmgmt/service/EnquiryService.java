package com.somasai.landmgmt.service;

import com.somasai.landmgmt.dto.EnquiryDto;
import com.somasai.landmgmt.entity.Enquiry;
import com.somasai.landmgmt.entity.Plot;
import com.somasai.landmgmt.exception.NotFoundException;
import com.somasai.landmgmt.repository.EnquiryRepository;
import com.somasai.landmgmt.repository.PlotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EnquiryService {
    private final EnquiryRepository enquiries;
    private final PlotRepository plots;
    private final ProjectService projectService;

    public EnquiryDto create(EnquiryDto d) {
        Enquiry e = new Enquiry();
        if (d.projectId() != null) e.setProjectId(projectService.findPublished(d.projectId()).getId());
        if (d.plotId() != null) {
            Plot p = plots.findById(d.plotId()).orElseThrow(() -> new NotFoundException("Plot " + d.plotId() + " not found"));
            e.setPlotId(p.getId());
            e.setPlotNumber(p.getPlotNumber());
            e.setProjectId(p.getProjectId());
        }
        e.setName(d.name().trim());
        e.setPhone(d.phone().trim());
        e.setEmail(d.email());
        e.setMessage(d.message());
        return toDto(enquiries.save(e));
    }

    public List<EnquiryDto> list() { return enquiries.findTop200ByOrderByCreatedAtDesc().stream().map(this::toDto).toList(); }

    private EnquiryDto toDto(Enquiry e) {
        return new EnquiryDto(e.getId(), e.getProjectId(), e.getPlotId(), e.getPlotNumber(), e.getName(), e.getPhone(),
                e.getEmail(), e.getMessage(), e.getCreatedAt());
    }
}
