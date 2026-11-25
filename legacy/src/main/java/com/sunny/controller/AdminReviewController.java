package com.sunny.controller;

import com.sunny.dto.ReviewResponse;
import com.sunny.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/reviews")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminReviewController {

    private final ReviewService reviewService;

    @GetMapping
    public ResponseEntity<List<ReviewResponse>> getAllReviews() {
        return ResponseEntity.ok(reviewService.getAllReviews());
    }

    @PostMapping("/{id}/reply")
    public ResponseEntity<ReviewResponse> replyReview(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String reply = body.get("reply");
        return ResponseEntity.ok(reviewService.replyReview(id, reply));
    }

    @PatchMapping("/{id}/toggle-status")
    public ResponseEntity<ReviewResponse> toggleReviewStatus(@PathVariable Long id) {
        return ResponseEntity.ok(reviewService.toggleReviewStatus(id));
    }
}
