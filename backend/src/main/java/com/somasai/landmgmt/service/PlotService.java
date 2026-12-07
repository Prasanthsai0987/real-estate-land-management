package com.somasai.landmgmt.service;

import com.somasai.landmgmt.dto.*;
import com.somasai.landmgmt.entity.Plot;
import com.somasai.landmgmt.entity.PlotStatus;
import com.somasai.landmgmt.entity.SaleHistory;
import com.somasai.landmgmt.exception.NotFoundException;
import com.somasai.landmgmt.repository.PlotRepository;
import com.somasai.landmgmt.repository.SaleHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PlotService {
    private final PlotRepository plots;
    private final SaleHistoryRepository history;
    private final ProjectService projectService;

    public List<PlotDto> listPublic(Long projectId) {
        projectService.findPublished(projectId);
        return plots.findByProjectIdOrderById(projectId).stream().map(this::toDto).toList();
    }

    public List<PlotDto> listAdmin(Long projectId) {
        projectService.find(projectId);
        return plots.findByProjectIdOrderById(projectId).stream().map(this::toDto).toList();
    }

    @Transactional
    public PlotDto create(PlotDto d) {
        projectService.find(d.projectId());
        String number = d.plotNumber().trim();
        if (plots.existsByProjectIdAndPlotNumber(d.projectId(), number))
            throw new IllegalArgumentException("Plot " + number + " already exists in this project");
        Plot p = new Plot();
        p.setProjectId(d.projectId());
        apply(p, d);
        Plot saved = plots.save(p);
        log(saved, "STATUS", "-", saved.getStatus().name(), null);
        return toDto(saved);
    }

    @Transactional
    public PlotDto update(Long id, PlotDto d) {
        Plot p = find(id);
        PlotStatus oldStatus = p.getStatus();
        BigDecimal oldPrice = p.getPrice();
        String number = d.plotNumber().trim();
        if (!number.equals(p.getPlotNumber()) && plots.existsByProjectIdAndPlotNumber(p.getProjectId(), number))
            throw new IllegalArgumentException("Plot " + number + " already exists in this project");
        apply(p, d);
        Plot saved = plots.save(p);
        if (oldStatus != saved.getStatus()) log(saved, "STATUS", oldStatus.name(), saved.getStatus().name(), null);
        if (oldPrice != null && oldPrice.compareTo(saved.getPrice()) != 0) log(saved, "PRICE", oldPrice.toPlainString(), saved.getPrice().toPlainString(), null);
        return toDto(saved);
    }

    @Transactional
    public PlotDto changeStatus(Long id, StatusRequest r) {
        Plot p = find(id);
        PlotStatus old = p.getStatus();
        if (old != r.status()) {
            p.setStatus(r.status());
            plots.save(p);
            log(p, "STATUS", old.name(), r.status().name(), r.buyerName());
        }
        return toDto(p);
    }

    @Transactional
    public PlotDto changePrice(Long id, PriceRequest r) {
        Plot p = find(id);
        BigDecimal old = p.getPrice();
        if (old == null || old.compareTo(r.price()) != 0) {
            p.setPrice(r.price());
            plots.save(p);
            log(p, "PRICE", old == null ? "-" : old.toPlainString(), r.price().toPlainString(), null);
        }
        return toDto(p);
    }

    @Transactional
    public PlotDto changePosition(Long id, PositionRequest r) {
        Plot p = find(id);
        p.setPosX(r.posX()); p.setPosY(r.posY()); p.setPosW(r.posW()); p.setPosH(r.posH());
        return toDto(plots.save(p));
    }

    public void delete(Long id) { plots.delete(find(id)); }

    public List<SaleHistory> history(Long projectId) {
        return projectId == null ? history.findTop200ByOrderByChangedAtDesc()
                : history.findTop200ByProjectIdOrderByChangedAtDesc(projectId);
    }

    private Plot find(Long id) {
        return plots.findById(id).orElseThrow(() -> new NotFoundException("Plot " + id + " not found"));
    }

    private void apply(Plot p, PlotDto d) {
        p.setPlotNumber(d.plotNumber().trim());
        p.setWidth(d.width());
        p.setLength(d.length());
        p.setAreaSqYd(Math.round(d.width() * d.length() / 9.0 * 100.0) / 100.0);
        p.setPrice(d.price());
        p.setStatus(d.status());
        p.setPosX(d.posX()); p.setPosY(d.posY()); p.setPosW(d.posW()); p.setPosH(d.posH());
    }

    private void log(Plot p, String event, String oldV, String newV, String buyer) {
        SaleHistory h = new SaleHistory();
        h.setProjectId(p.getProjectId()); h.setPlotId(p.getId()); h.setPlotNumber(p.getPlotNumber());
        h.setEvent(event); h.setOldValue(oldV); h.setNewValue(newV); h.setPrice(p.getPrice()); h.setBuyerName(buyer);
        history.save(h);
    }

    private PlotDto toDto(Plot p) {
        return new PlotDto(p.getId(), p.getProjectId(), p.getPlotNumber(), p.getWidth(), p.getLength(), p.getAreaSqYd(),
                p.getPrice(), p.getStatus(), p.getPosX(), p.getPosY(), p.getPosW(), p.getPosH());
    }
}
