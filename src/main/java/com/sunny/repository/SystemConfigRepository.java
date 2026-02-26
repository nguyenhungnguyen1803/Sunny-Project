package com.sunny.repository;

import com.sunny.entity.SystemConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SystemConfigRepository extends JpaRepository<SystemConfig, Long> {

    List<SystemConfig> findByConfigGroup(String configGroup);

    Optional<SystemConfig> findByConfigGroupAndConfigKey(String configGroup, String configKey);
}
