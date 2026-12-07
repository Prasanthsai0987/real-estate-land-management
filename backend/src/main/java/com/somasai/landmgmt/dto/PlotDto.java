package com.somasai.landmgmt.dto;

import com.somasai.landmgmt.entity.PlotStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record PlotDto(
        Long id,
        @NotNull(message = "projectId is required") Long projectId,
        @NotBlank(message = "Plot number is required") @Size(max = 20) String plotNumber,
        @NotNull(message = "Width is required") @DecimalMin(value = "1", message = "Width must be at least 1 ft") Double width,
        @NotNull(message = "Length is required") @DecimalMin(value = "1", message = "Length must be at least 1 ft") Double length,
        Double areaSqYd,        // read-only (calculated)
        @NotNull(message = "Price is required") @DecimalMin(value = "0", message = "Price cannot be negative") BigDecimal price,
        @NotNull(message = "Status is required") PlotStatus status,
        @DecimalMin("0") @DecimalMax("100") Double posX,
        @DecimalMin("0") @DecimalMax("100") Double posY,
        @DecimalMin("0.5") @DecimalMax("100") Double posW,
        @DecimalMin("0.5") @DecimalMax("100") Double posH) {
}
