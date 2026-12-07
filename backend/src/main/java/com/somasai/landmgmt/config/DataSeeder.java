
package com.somasai.landmgmt.config;

import com.somasai.landmgmt.entity.Plot;
import com.somasai.landmgmt.entity.PlotStatus;
import com.somasai.landmgmt.entity.Project;
import com.somasai.landmgmt.repository.PlotRepository;
import com.somasai.landmgmt.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ProjectRepository projects;
    private final PlotRepository plots;

    @Override
    public void run(String... args) {

        Project project = projects.findAll()
                .stream()
                .filter(p -> p.getName().equals("Soma Sai Gardens"))
                .findFirst()
                .orElse(null);

        if (project == null) {
            project = new Project();
            project.setName("Soma Sai Gardens");
            project.setLocation("Podalakur, Nellore District, Andhra Pradesh");
            project.setDescription(
                    "A premium township plotted layout on the Podalakur to Nellore main road."
            );
            project.setLatitude(14.3844);
            project.setLongitude(79.7331);
            project.setLayoutImageUrl("/layouts/soma-sai-gardens.png");
            project.setPublished(true);

            project = projects.save(project);
        }

        final Long projectId = project.getId();

        // Add missing plots 82 to 101.
        for (int number = 82; number <= 101; number++) {

            String plotNumber = String.valueOf(number);

            boolean exists = plots.findAll()
                    .stream()
                    .anyMatch(p ->
                            p.getProjectId().equals(projectId)
                                    && p.getPlotNumber().equals(plotNumber)
                    );

            if (exists) {
                continue;
            }

            Plot plot = new Plot();
            plot.setProjectId(projectId);
            plot.setPlotNumber(plotNumber);
            plot.setWidth(36.0);
            plot.setLength(36.0);
            plot.setAreaSqYd(144.0);
            plot.setPrice(new BigDecimal("1800000"));
            plot.setStatus(PlotStatus.AVAILABLE);

            // These plots will appear in the "Plots not on the map" list.
            plot.setPosX(null);
            plot.setPosY(null);
            plot.setPosW(null);
            plot.setPosH(null);

            plots.save(plot);
        }
    }
}
