package com.somasai.landmgmt.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public record EnquiryDto(
        Long id,
        Long projectId,
        Long plotId,
        String plotNumber,      // read-only
        @NotBlank(message = "Name is required") @Size(max = 100) String name,
        @NotBlank(message = "Phone is required") @Pattern(regexp = "^[0-9+\\- ]{8,15}$", message = "Enter a valid phone number") String phone,
        @Email(message = "Enter a valid email") @Size(max = 150) String email,
        @Size(max = 1000) String message,
        LocalDateTime createdAt) {
}
