package com.somasai.landmgmt.dto;

import jakarta.validation.constraints.*;

public record ProjectDto(
        Long id,
        @NotBlank(message = "Project name is required") @Size(max = 150) String name,
        @Size(max = 250) String location,
        @Size(max = 2000) String description,
        @DecimalMin("-90") @DecimalMax("90") Double latitude,
        @DecimalMin("-180") @DecimalMax("180") Double longitude,
        @Size(max = 1000) String layoutImageUrl,
        boolean published,
        Long totalPlots,        // read-only
        Long availablePlots) {  // read-only
}
