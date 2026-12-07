package com.somasai.landmgmt.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record PriceRequest(@NotNull(message = "Price is required") @DecimalMin("0") BigDecimal price) {
}
