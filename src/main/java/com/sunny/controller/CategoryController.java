package com.sunny.controller;

import com.sunny.entity.Category;
import com.sunny.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;

    @GetMapping
    public ResponseEntity<List<Category>> getActiveCategories() {
        List<Category> categories = categoryRepository.findAll().stream()
                .filter(c -> Boolean.TRUE.equals(c.getIsActive()))
                .filter(c -> Boolean.TRUE.equals(c.getShowOnHomepage()))
                .filter(c -> c.getParent() == null) // Only top-level categories for homepage "Dòng Sản Phẩm"
                .toList();
        return ResponseEntity.ok(categories);
    }
}
