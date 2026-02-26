package com.sunny.controller;

import com.sunny.service.SystemConfigService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/system-config")
@RequiredArgsConstructor
public class SystemConfigController {

    private final SystemConfigService systemConfigService;

    /**
     * GET /api/admin/system-config
     * Returns all config groups as a nested map: { store: {key: val}, shipping:
     * {key: val}, ... }
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Map<String, String>>> getAllConfigs() {
        return ResponseEntity.ok(systemConfigService.getAllConfigsGrouped());
    }

    /**
     * GET /api/admin/system-config/{group}
     * Returns all configs for a specific group
     */
    @GetMapping("/{group}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> getGroupConfigs(@PathVariable String group) {
        return ResponseEntity.ok(systemConfigService.getConfigsByGroup(group));
    }

    /**
     * PUT /api/admin/system-config
     * Save all config groups at once.
     * Body: { store: {key: val}, shipping: {key: val}, ... }
     */
    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> saveAllConfigs(
            @RequestBody Map<String, Map<String, String>> allConfigs) {
        systemConfigService.saveAllConfigs(allConfigs);
        return ResponseEntity.ok(Map.of(
                "message", "Lưu cấu hình thành công",
                "success", true));
    }

    /**
     * PUT /api/admin/system-config/{group}
     * Save configs for a specific group.
     * Body: { key: value, key2: value2, ... }
     */
    @PutMapping("/{group}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> saveGroupConfigs(
            @PathVariable String group,
            @RequestBody Map<String, String> keyValues) {
        systemConfigService.saveGroupConfigs(group, keyValues);
        return ResponseEntity.ok(Map.of(
                "message", "Lưu cấu hình nhóm '" + group + "' thành công",
                "success", true));
    }
}
