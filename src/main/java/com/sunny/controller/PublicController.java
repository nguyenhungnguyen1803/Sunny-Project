package com.sunny.controller;

import com.sunny.service.SystemConfigService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final SystemConfigService systemConfigService;

    /**
     * GET /api/public/system-config
     * Returns public (non-sensitive) system configurations
     */
    @GetMapping("/system-config")
    public ResponseEntity<Map<String, Map<String, String>>> getPublicConfigs() {
        Map<String, Map<String, String>> allConfigs = systemConfigService.getAllConfigsGrouped();
        Map<String, Map<String, String>> publicConfigs = new HashMap<>();

        // Groups to include in public API
        Set<String> publicGroups = Set.of("store", "shipping", "seo", "maintenance");

        for (String group : publicGroups) {
            if (allConfigs.containsKey(group)) {
                Map<String, String> groupData = new HashMap<>(allConfigs.get(group));

                // Filter out sensitive keys within groups if necessary
                if ("maintenance".equals(group)) {
                    groupData.remove("allowedIPs"); // Hide allowed IPs from public
                }

                publicConfigs.put(group, groupData);
            }
        }

        return ResponseEntity.ok(publicConfigs);
    }
}
