package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewStatusResponse {
    private boolean canReview;
    private ReviewResponse existingReview; // null nếu chưa review
}
