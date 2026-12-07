package com.somasai.landmgmt.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/** One row for every status change or price change of a plot. */
@Entity
@Getter @Setter
public class SaleHistory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long projectId;
    private Long plotId;
    private String plotNumber;
    private String event;      // STATUS or PRICE
    private String oldValue;
    private String newValue;
    @Column(precision = 14, scale = 2)
    private BigDecimal price;
    private String buyerName;
    private LocalDateTime changedAt = LocalDateTime.now();
}
