package com.somasai.landmgmt.controller;

import com.somasai.landmgmt.dto.EnquiryDto;
import com.somasai.landmgmt.service.EnquiryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/enquiries")
@RequiredArgsConstructor
public class EnquiryController {
    private final EnquiryService enquiries;

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public EnquiryDto create(@Valid @RequestBody EnquiryDto d) { return enquiries.create(d); }

    @GetMapping public List<EnquiryDto> list() { return enquiries.list(); }   // admin, no auth in prototype
}
