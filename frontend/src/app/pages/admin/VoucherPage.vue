<template>
  <div class="voucher-placeholder animate-fade-in">
    <el-card class="lux-card text-center py-5 shadow-sm">
      <div class="py-5">
        <el-icon class="placeholder-icon mb-4"><Ticket /></el-icon>
        <h2 class="fw-800 text-main ls-tight mb-3">Tính Năng Đang Phát Triển</h2>
        <p class="text-muted ls-wide mb-5">Hệ thống quản lý Voucher và Chương trình khuyến mãi sẽ sớm ra mắt.</p>
        
        <div class="d-flex justify-content-center gap-3">
          <el-button type="primary" class="lux-btn-primary" @click="$router.push('/admin/dashboard')">
            Quay lại Tổng Quan
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { Ticket } from '@element-plus/icons-vue';
</script>

<style scoped>
.voucher-placeholder {
  max-width: 800px;
  margin: 100px auto;
}

.placeholder-icon {
  font-size: 80px;
  color: #28a745;
  opacity: 0.2;
}

.lux-card {
  border-radius: 24px;
  border: none;
  background: white;
}

.lux-btn-primary {
  background: #111 !important;
  border: none !important;
  border-radius: 12px !important;
  padding: 12px 30px !important;
  font-weight: 700 !important;
  letter-spacing: 1px !important;
  height: auto !important;
}

.text-main { color: #1a1a1a; }
.fw-800 { font-weight: 800; }
.ls-tight { letter-spacing: -0.02em; }
.ls-wide { letter-spacing: 0.05em; }
</style>
