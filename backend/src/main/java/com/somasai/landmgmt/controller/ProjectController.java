package com.somasai.landmgmt.controller;

import com.somasai.landmgmt.dto.PlotDto;
import com.somasai.landmgmt.dto.ProjectDto;
import com.somasai.landmgmt.service.PlotService;
import com.somasai.landmgmt.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProjectController {
    private final ProjectService projects;
    private final PlotService plots;

    // ---- public (published only)
    @GetMapping("/projects") public List<ProjectDto> published() { return projects.listPublished(); }
    @GetMapping("/projects/{id}") public ProjectDto one(@PathVariable Long id) { return projects.getPublished(id); }
    @GetMapping("/projects/{id}/plots") public List<PlotDto> publicPlots(@PathVariable Long id) { return plots.listPublic(id); }

    // ---- admin (NO AUTH in this prototype)
    @GetMapping("/admin/projects") public List<ProjectDto> all() { return projects.listAll(); }
    @GetMapping("/admin/projects/{id}/plots") public List<PlotDto> adminPlots(@PathVariable Long id) { return plots.listAdmin(id); }
    @PostMapping("/projects") @ResponseStatus(HttpStatus.CREATED)
    public ProjectDto create(@Valid @RequestBody ProjectDto d) { return projects.create(d); }
    @PutMapping("/projects/{id}")
    public ProjectDto update(@PathVariable Long id, @Valid @RequestBody ProjectDto d) { return projects.update(id, d); }
}
