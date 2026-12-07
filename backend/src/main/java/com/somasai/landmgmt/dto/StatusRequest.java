package com.somasai.landmgmt.dto;

import com.somasai.landmgmt.entity.PlotStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StatusRequest(@NotNull(message = "Status is required") PlotStatus status,
                            @Size(max = 150) String buyerName) {
}
