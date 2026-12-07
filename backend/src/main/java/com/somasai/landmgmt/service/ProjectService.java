package com.somasai.landmgmt.service;

import com.somasai.landmgmt.dto.ProjectDto;
import com.somasai.landmgmt.entity.PlotStatus;
import com.somasai.landmgmt.entity.Project;
import com.somasai.landmgmt.exception.NotFoundException;
import com.somasai.landmgmt.repository.PlotRepository;
import com.somasai.landmgmt.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {
    private final ProjectRepository projects;
    private final PlotRepository plots;

    public List<ProjectDto> listPublished() { return projects.findByPublishedTrueOrderByIdDesc().stream().map(this::toDto).toList(); }
    public List<ProjectDto> listAll() { return projects.findAllByOrderByIdDesc().stream().map(this::toDto).toList(); }

    public Project find(Long id) {
        return projects.findById(id).orElseThrow(() -> new NotFoundException("Project " + id + " not found"));
    }

    /** Public lookup: unpublished projects look like they do not exist. */
    public Project findPublished(Long id) {
        Project p = find(id);
        if (!p.isPublished()) throw new NotFoundException("Project " + id + " not found");
        return p;
    }

    public ProjectDto getPublished(Long id) { return toDto(findPublished(id)); }

    public ProjectDto create(ProjectDto d) { return toDto(projects.save(apply(new Project(), d))); }

    public ProjectDto update(Long id, ProjectDto d) { return toDto(projects.save(apply(find(id), d))); }

    private Project apply(Project p, ProjectDto d) {
        p.setName(d.name().trim());
        p.setLocation(d.location());
        p.setDescription(d.description());
        p.setLatitude(d.latitude());
        p.setLongitude(d.longitude());
        p.setLayoutImageUrl(d.layoutImageUrl());
        p.setPublished(d.published());
        return p;
    }

    private ProjectDto toDto(Project p) {
        return new ProjectDto(p.getId(), p.getName(), p.getLocation(), p.getDescription(), p.getLatitude(),
                p.getLongitude(), p.getLayoutImageUrl(), p.isPublished(),
                plots.countByProjectId(p.getId()), plots.countByProjectIdAndStatus(p.getId(), PlotStatus.AVAILABLE));
    }
}
