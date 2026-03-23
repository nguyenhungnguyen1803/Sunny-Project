package com.sunny.dto;

import java.time.LocalDateTime;

public record CategoryDTO(
    Long id,
    String name,
    String slug,
    String description,
    String imageUrl,
    Long parentId,
    Boolean isActive,
    Boolean showOnHomepage,
    Integer productCount,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
