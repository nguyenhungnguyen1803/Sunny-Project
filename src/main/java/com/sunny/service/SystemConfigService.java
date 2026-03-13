package com.sunny.service;

import com.sunny.entity.SystemConfig;
import com.sunny.repository.SystemConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SystemConfigService {

    private final SystemConfigRepository systemConfigRepository;

    /**
     * Get all configs as a nested map: { groupName: { key: value } }
     */
    public Map<String, Map<String, String>> getAllConfigsGrouped() {
        List<SystemConfig> all = systemConfigRepository.findAll();
        return all.stream().collect(
                Collectors.groupingBy(
                        SystemConfig::getConfigGroup,
                        Collectors.toMap(SystemConfig::getConfigKey,
                                c -> c.getConfigValue() != null ? c.getConfigValue() : "")));
    }

    /**
     * Get all configs for a specific group
     */
    public Map<String, String> getConfigsByGroup(String group) {
        return systemConfigRepository.findByConfigGroup(group).stream()
                .collect(Collectors.toMap(SystemConfig::getConfigKey,
                        c -> c.getConfigValue() != null ? c.getConfigValue() : ""));
    }


    /**
     * Detect value_type from the string representation.
     * Returns: BOOLEAN | NUMBER | JSON | STRING
     */

    private String detectValueType(String value) {
        if (value == null || value.isEmpty()) return "STRING";
        String trimmed = value.trim();
        if ("true".equalsIgnoreCase(trimmed) || "false".equalsIgnoreCase(trimmed)) return "BOOLEAN";
        if (trimmed.startsWith("[") || trimmed.startsWith("{")) return "JSON";
        try {
            new java.math.BigDecimal(trimmed);
            return "NUMBER";
        } catch (NumberFormatException ignored) {}
        return "STRING";
    }

    @Transactional
    public void saveGroupConfigs(String group, Map<String, String> keyValues) {
        for (Map.Entry<String, String> entry : keyValues.entrySet()) {
            String key = entry.getKey();
            String value = entry.getValue() != null ? entry.getValue() : "";
            String valueType = detectValueType(value);

            Optional<SystemConfig> existing = systemConfigRepository
                    .findByConfigGroupAndConfigKey(group, key);

            if (existing.isPresent()) {
                existing.get().setConfigValue(value);
                existing.get().setValueType(valueType);
                systemConfigRepository.save(existing.get());
            } else {
                SystemConfig config = new SystemConfig();
                config.setConfigGroup(group);
                config.setConfigKey(key);
                config.setConfigValue(value);
                config.setValueType(valueType);
                systemConfigRepository.save(config);
            }
        }
    }

    /**
     * Save all groups at once from a nested map
     */
    @Transactional
    public void saveAllConfigs(Map<String, Map<String, String>> allConfigs) {
        for (Map.Entry<String, Map<String, String>> groupEntry : allConfigs.entrySet()) {
            saveGroupConfigs(groupEntry.getKey(), groupEntry.getValue());
        }
    }

    /**
     * Get a single config value
     */
    public String getConfigValue(String group, String key) {
        return systemConfigRepository.findByConfigGroupAndConfigKey(group, key)
                .map(SystemConfig::getConfigValue)
                .orElse(null);
    }

    /**
     * Get a single config value with default
     */
    public String getConfigValue(String group, String key, String defaultValue) {
        return systemConfigRepository.findByConfigGroupAndConfigKey(group, key)
                .map(c -> c.getConfigValue() != null ? c.getConfigValue() : defaultValue)
                .orElse(defaultValue);
    }
}
