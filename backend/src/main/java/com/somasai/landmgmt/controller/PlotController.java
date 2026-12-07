package com.somasai.landmgmt.controller;

import com.somasai.landmgmt.dto.*;
import com.somasai.landmgmt.entity.SaleHistory;
import com.somasai.landmgmt.service.PlotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/** All write endpoints here are open to everyone (prototype, no authentication). */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PlotController {
    private final PlotService plots;

    @PostMapping("/plots") @ResponseStatus(HttpStatus.CREATED)
    public PlotDto create(@Valid @RequestBody PlotDto d) { return plots.create(d); }

    @PutMapping("/plots/{id}")
    public PlotDto update(@PathVariable Long id, @Valid @RequestBody PlotDto d) { return plots.update(id, d); }

    @PatchMapping("/plots/{id}/status")
    public PlotDto status(@PathVariable Long id, @Valid @RequestBody StatusRequest r) { return plots.changeStatus(id, r); }

    @PatchMapping("/plots/{id}/price")
    public PlotDto price(@PathVariable Long id, @Valid @RequestBody PriceRequest r) { return plots.changePrice(id, r); }

    @PatchMapping("/plots/{id}/position")
    public PlotDto position(@PathVariable Long id, @Valid @RequestBody PositionRequest r) { return plots.changePosition(id, r); }

    @DeleteMapping("/plots/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { plots.delete(id); }

    @GetMapping("/sales")
    public List<SaleHistory> sales(@RequestParam(required = false) Long projectId) { return plots.history(projectId); }
}
