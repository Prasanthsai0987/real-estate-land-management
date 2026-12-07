package com.somasai.landmgmt.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"projectId", "plotNumber"}))
@Getter @Setter
public class Plot {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long projectId;
    @Column(nullable = false, length = 20)
    private String plotNumber;
    private Double width;      // feet
    private Double length;     // feet
    private Double areaSqYd;   // calculated = width * length / 9
    @Column(precision = 14, scale = 2)
    private BigDecimal price;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PlotStatus status = PlotStatus.AVAILABLE;
    // position on the layout image, in percent (0-100)
    private Double posX;
    private Double posY;
    private Double posW;
    private Double posH;
}
