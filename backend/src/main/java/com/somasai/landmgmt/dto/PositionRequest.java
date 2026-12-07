package com.somasai.landmgmt.dto;

import jakarta.validation.constraints.*;

public record PositionRequest(
        @NotNull @DecimalMin("0") @DecimalMax("100") Double posX,
        @NotNull @DecimalMin("0") @DecimalMax("100") Double posY,
        @NotNull @DecimalMin("0.5") @DecimalMax("100") Double posW,
        @NotNull @DecimalMin("0.5") @DecimalMax("100") Double posH) {
}
