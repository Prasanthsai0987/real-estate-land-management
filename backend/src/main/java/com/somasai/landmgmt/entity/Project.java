package com.somasai.landmgmt.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Getter @Setter
public class Project {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name;
    private String location;
    @Column(length = 2000)
    private String description;
    private Double latitude;
    private Double longitude;
    @Column(length = 1000)
    private String layoutImageUrl;
    private boolean published = true;
    private LocalDateTime createdAt = LocalDateTime.now();
}
