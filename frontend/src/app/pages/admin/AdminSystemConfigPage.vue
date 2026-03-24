<template>
  <div class="sys-config-page">
    <!-- Page Header -->
    <div class="page-header mb-5">
      <div class="d-flex align-items-center justify-content-between">
        <div>
          <h2 class="page-title mb-1">Cấu Hình Hệ Thống</h2>
          <p class="page-subtitle text-muted">Quản lý và tùy chỉnh các thông số vận hành của hệ thống</p>
        </div>
        <div class="d-flex gap-3">
          <el-button plain @click="resetConfig">
            <el-icon class="me-1"><RefreshLeft /></el-icon>
            Đặt lại mặc định
          </el-button>
          <el-button type="primary" class="save-btn" :loading="saving" @click="saveAllConfig">
            <el-icon class="me-1"><Check /></el-icon>
            Lưu Cấu Hình
          </el-button>
        </div>
      </div>
    </div>

    <!-- Status Banner -->
    <el-alert
      v-if="lastSaved"
      :title="`Lưu thành công lúc ${lastSaved}`"
      type="success"
      show-icon
      closable
      class="mb-4"
    />

    <!-- Tabs -->
    <el-tabs v-model="activeTab" class="config-tabs" type="border-card">

      <!-- ===== TAB 1: THÔNG TIN CỬA HÀNG ===== -->
      <el-tab-pane name="store">
        <template #label>
          <span class="tab-label"><i class="bi bi-shop me-2"></i>Thông Tin Cửa Hàng</span>
        </template>
        <div class="tab-content-inner">
          <div class="config-section">
            <div class="section-title">
              <el-icon><Shop /></el-icon>
              <span>Thông tin cơ bản</span>
            </div>
            <el-row :gutter="24">
              <el-col :span="24" class="mb-4">
                <div class="online-only-hero-toggle p-4 rounded-4 d-flex align-items-center justify-content-between" :class="{ 'is-online': config.store.onlineOnly }">
                  <div class="d-flex align-items-center gap-3">
                    <div class="toggle-icon-lux">
                      <i class="bi" :class="config.store.onlineOnly ? 'bi-cloud-check-fill' : 'bi-shop-window'"></i>
                    </div>
                    <div>
                      <h6 class="fw-800 mb-1">Chế độ bán Online duy nhất</h6>
                      <p class="text-muted smaller mb-0">Ẩn địa chỉ và giờ mở cửa trên website khi bật chế độ này</p>
                    </div>
                  </div>
                  <el-switch v-model="config.store.onlineOnly" size="large" active-color="#28a745" />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Tên Cửa Hàng <span class="required">*</span></label>
                  <el-input v-model="config.store.name" placeholder="VD: Sunny Store" size="large" />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Slogan / Tagline</label>
                  <el-input v-model="config.store.slogan" placeholder="VD: Chất lượng tạo nên sự khác biệt" size="large" />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Email Liên Hệ <span class="required">*</span></label>
                  <el-input v-model="config.store.email" type="email" placeholder="contact@sunny.vn" size="large">
                    <template #prefix><el-icon><Message /></el-icon></template>
                  </el-input>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Số Điện Thoại</label>
                  <el-input v-model="config.store.phone" placeholder="0900 000 000" size="large">
                    <template #prefix><el-icon><Phone /></el-icon></template>
                  </el-input>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="form-group">
                  <label class="form-label">Địa Chỉ Cửa Hàng</label>
                  <el-input v-model="config.store.address" type="textarea" :rows="2" placeholder="Số nhà, đường, quận/huyện, tỉnh/thành phố" />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Website</label>
                  <el-input v-model="config.store.website" placeholder="https://sunny.vn" size="large">
                    <template #prefix><el-icon><Link /></el-icon></template>
                  </el-input>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Đơn Vị Tiền Tệ</label>
                  <el-select v-model="config.store.currency" size="large" class="w-100">
                    <el-option label="VND - Việt Nam Đồng" value="VND" />
                    <el-option label="USD - US Dollar" value="USD" />
                  </el-select>
                </div>
              </el-col>
            </el-row>
          </div>

          <div class="config-section" :class="{ 'section-disabled': config.store.onlineOnly }">
            <div class="section-title">
              <el-icon><Clock /></el-icon>
              <span>Thời gian hoạt động</span>
              <el-tag v-if="config.store.onlineOnly" type="info" size="small" class="ms-2">Bị ẩn khi bán Online</el-tag>
            </div>
            <el-row :gutter="24">
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Giờ Mở Cửa</label>
                  <el-time-picker v-model="config.store.openTime" format="HH:mm" value-format="HH:mm" placeholder="08:00" size="large" class="w-100" />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Giờ Đóng Cửa</label>
                  <el-time-picker v-model="config.store.closeTime" format="HH:mm" value-format="HH:mm" placeholder="22:00" size="large" class="w-100" />
                </div>
              </el-col>
              <el-col :span="24">
                <div class="form-group">
                  <label class="form-label">Ngày hoạt động trong tuần</label>
                  <el-checkbox-group v-model="config.store.workingDays">
                    <el-checkbox value="Mon">Thứ 2</el-checkbox>
                    <el-checkbox value="Tue">Thứ 3</el-checkbox>
                    <el-checkbox value="Wed">Thứ 4</el-checkbox>
                    <el-checkbox value="Thu">Thứ 5</el-checkbox>
                    <el-checkbox value="Fri">Thứ 6</el-checkbox>
                    <el-checkbox value="Sat">Thứ 7</el-checkbox>
                    <el-checkbox value="Sun">Chủ Nhật</el-checkbox>
                  </el-checkbox-group>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </el-tab-pane>

      <!-- ===== TAB 2: VẬN CHUYỂN ===== -->
      <el-tab-pane name="shipping">
        <template #label>
          <span class="tab-label"><i class="bi bi-truck me-2"></i>Vận Chuyển</span>
        </template>
        <div class="tab-content-inner">
          <div class="config-section">
            <div class="section-title">
              <el-icon><Van /></el-icon>
              <span>Cài đặt phí vận chuyển</span>
            </div>
            <el-row :gutter="24">
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Phí Giao Hàng Mặc Định (VNĐ)</label>
                  <el-input-number
                    v-model="config.shipping.defaultFee"
                    :min="0"
                    :step="1000"
                    :formatter="(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')"
                    :parser="(v) => v.replace(/,/g, '')"
                    size="large"
                    class="w-100"
                  />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Ngưỡng Miễn Phí Ship (VNĐ)</label>
                  <el-input-number
                    v-model="config.shipping.freeThreshold"
                    :min="0"
                    :step="10000"
                    :formatter="(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')"
                    :parser="(v) => v.replace(/,/g, '')"
                    size="large"
                    class="w-100"
                  />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Thời Gian Giao Hàng Dự Kiến (ngày)</label>
                  <el-input-number v-model="config.shipping.estimatedDays" :min="1" :max="30" size="large" class="w-100" />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Khối Lượng Tối Đa Cho Phép (kg)</label>
                  <el-input-number v-model="config.shipping.maxWeight" :min="1" :max="100" size="large" class="w-100" />
                </div>
              </el-col>
            </el-row>

            <div class="toggle-group mt-4">
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Giao Hàng Miễn Phí</span>
                  <span class="toggle-desc">Áp dụng khi đơn hàng đạt ngưỡng 500k sẽ giao miễn phí</span>
                </div>
                <el-switch v-model="config.shipping.freeShippingEnabled" active-color="#28a745" />
              </div>
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Cho Phép Đặt Hàng COD</span>
                  <span class="toggle-desc">Thanh toán khi nhận hàng</span>
                </div>
                <el-switch v-model="config.shipping.codEnabled" active-color="#28a745" />
              </div>
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Cho Phép Chuyển Khoản Ngân Hàng</span>
                  <span class="toggle-desc">Thanh toán qua mã QR/Internet Banking</span>
                </div>
                <el-switch v-model="config.shipping.bankingEnabled" active-color="#28a745" />
              </div>

              <div v-if="config.shipping.bankingEnabled" class="banking-config-sub-section mt-3 p-3 rounded-3 bg-light border">
                <el-row :gutter="20">
                  <el-col :span="24" class="mb-3">
                    <label class="form-label small fw-bold">Ngân hàng nhận tiền (VietQR)</label>
                    <el-select v-model="config.shipping.bankId" placeholder="Chọn ngân hàng" class="w-100">
                      <el-option v-for="bank in vietqrBanks" :key="bank.code" :label="`${bank.name} (${bank.code})`" :value="bank.code" />
                    </el-select>
                  </el-col>
                  <el-col :span="12">
                    <label class="form-label small fw-bold">Số tài khoản</label>
                    <el-input 
                      v-model="config.shipping.bankAccountNo" 
                      placeholder="Nhập số tài khoản" 
                    />
                  </el-col>
                  <el-col :span="12">
                    <label class="form-label small fw-bold">Tên chủ tài khoản (Không dấu)</label>
                    <el-input 
                      v-model="config.shipping.bankAccountName" 
                      placeholder="NGUYEN VAN A" 
                    />
                  </el-col>
                </el-row>
              </div>
            </div>
          </div>

          <div class="config-section">
            <div class="section-title">
              <el-icon><DocumentDelete /></el-icon>
              <span>Chính sách đổi trả</span>
            </div>
            <el-row :gutter="24">
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Thời Hạn Đổi Trả (ngày)</label>
                  <el-input-number v-model="config.shipping.returnDays" :min="1" :max="60" size="large" class="w-100" />
                </div>
              </el-col>
              <el-col :span="24">
                <div class="form-group">
                  <label class="form-label">Chính Sách Đổi Trả (hiển thị cho khách hàng)</label>
                  <el-input
                    v-model="config.shipping.returnPolicy"
                    type="textarea"
                    :rows="3"
                    placeholder="Mô tả chính sách đổi trả của cửa hàng..."
                  />
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </el-tab-pane>

      <!-- ===== TAB 3: SEO ===== -->
      <el-tab-pane name="seo">
        <template #label>
          <span class="tab-label"><i class="bi bi-search me-2"></i>SEO & Meta</span>
        </template>
        <div class="tab-content-inner">
          <div class="config-section">
            <div class="section-title">
              <el-icon><Promotion /></el-icon>
              <span>Tối ưu công cụ tìm kiếm</span>
            </div>
            <el-row :gutter="24">
              <el-col :span="24">
                <div class="form-group">
                  <label class="form-label">Tiêu Đề Trang Mặc Định (Meta Title)</label>
                  <el-input v-model="config.seo.metaTitle" placeholder="VD: Sunny Store - Mua sắm thông minh" size="large">
                    <template #suffix>
                      <span class="char-count" :class="config.seo.metaTitle.length > 60 ? 'text-danger' : ''">
                        {{ config.seo.metaTitle.length }}/60
                      </span>
                    </template>
                  </el-input>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="form-group">
                  <label class="form-label">Mô Tả Trang Mặc Định (Meta Description)</label>
                  <el-input
                    v-model="config.seo.metaDescription"
                    type="textarea"
                    :rows="3"
                    placeholder="Mô tả ngắn gọn về cửa hàng (tối đa 160 ký tự)"
                  />
                  <div class="char-hint" :class="config.seo.metaDescription.length > 160 ? 'text-danger' : 'text-muted'">
                    {{ config.seo.metaDescription.length }}/160 ký tự
                  </div>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="form-group">
                  <label class="form-label">Từ Khoá (Keywords)</label>
                  <el-select
                    v-model="config.seo.keywords"
                    multiple
                    filterable
                    allow-create
                    default-first-option
                    placeholder="Thêm từ khoá và nhấn Enter"
                    size="large"
                    class="w-100"
                  />
                </div>
              </el-col>
              <el-col :span="24">
                <div class="form-group">
                  <label class="form-label">Google Analytics ID</label>
                  <el-input v-model="config.seo.googleAnalyticsId" placeholder="G-XXXXXXXXXX" size="large">
                    <template #prefix><span class="text-muted small">GA4</span></template>
                  </el-input>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="form-group">
                  <label class="form-label">Facebook Pixel ID</label>
                  <el-input v-model="config.seo.facebookPixelId" placeholder="000000000000000" size="large" />
                </div>
              </el-col>
            </el-row>

            <div class="toggle-group mt-4">
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Cho Phép Robot Lập Chỉ Mục</span>
                  <span class="toggle-desc">Cho phép Google/Bing crawl toàn bộ trang</span>
                </div>
                <el-switch v-model="config.seo.robotsIndexing" active-color="#28a745" />
              </div>
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Sitemap Tự Động</span>
                  <span class="toggle-desc">Tự động tạo sitemap.xml khi có sản phẩm mới</span>
                </div>
                <el-switch v-model="config.seo.autoSitemap" active-color="#28a745" />
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- ===== TAB 4: THÔNG BÁO ===== -->
      <el-tab-pane name="notifications">
        <template #label>
          <span class="tab-label"><i class="bi bi-bell me-2"></i>Thông Báo</span>
        </template>
        <div class="tab-content-inner">
          <div class="config-section">
            <div class="section-title">
              <el-icon><Bell /></el-icon>
              <span>Thông báo Email</span>
            </div>
            <el-row :gutter="24" class="mb-4">
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Email Người Gửi (From Email)</label>
                  <el-input v-model="config.notifications.fromEmail" placeholder="noreply@sunny.vn" size="large">
                    <template #prefix><el-icon><Message /></el-icon></template>
                  </el-input>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Tên Người Gửi</label>
                  <el-input v-model="config.notifications.fromName" placeholder="Sunny Store" size="large" />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Email Admin Nhận Thông Báo</label>
                  <el-input v-model="config.notifications.adminEmail" placeholder="admin@sunny.vn" size="large">
                    <template #prefix><el-icon><User /></el-icon></template>
                  </el-input>
                </div>
              </el-col>
            </el-row>

            <div class="toggle-group">
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Email Xác Nhận Đơn Hàng</span>
                  <span class="toggle-desc">Gửi email xác nhận đến khách sau khi đặt hàng</span>
                </div>
                <el-switch v-model="config.notifications.orderConfirmEmail" active-color="#28a745" />
              </div>
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Email Cập Nhật Trạng Thái Đơn</span>
                  <span class="toggle-desc">Thông báo khi đơn hàng thay đổi trạng thái</span>
                </div>
                <el-switch v-model="config.notifications.orderStatusEmail" active-color="#28a745" />
              </div>
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Thông Báo Đánh Giá Mới</span>
                  <span class="toggle-desc">Admin nhận thông báo khi có review mới</span>
                </div>
                <el-switch v-model="config.notifications.newReviewNotif" active-color="#28a745" />
              </div>
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Thông Báo Đơn Hàng Mới</span>
                  <span class="toggle-desc">Admin nhận thông báo ngay khi có đơn mới</span>
                </div>
                <el-switch v-model="config.notifications.newOrderNotif" active-color="#28a745" />
              </div>
              <div class="toggle-item">
                <div class="toggle-info">
                  <span class="toggle-label">Cảnh Báo Hàng Tồn Kho Thấp</span>
                  <span class="toggle-desc">Cảnh báo khi số lượng sản phẩm dưới ngưỡng</span>
                </div>
                <el-switch v-model="config.notifications.lowStockAlert" active-color="#28a745" />
              </div>
              <div class="toggle-item" v-if="config.notifications.lowStockAlert">
                <div class="toggle-info">
                  <span class="toggle-label">Ngưỡng Tồn Kho Thấp</span>
                  <span class="toggle-desc">Số lượng tối thiểu trước khi cảnh báo</span>
                </div>
                <el-input-number v-model="config.notifications.lowStockThreshold" :min="1" :max="100" size="small" />
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- ===== TAB 5: BẢO TRÌ ===== -->
      <el-tab-pane name="maintenance">
        <template #label>
          <span class="tab-label"><i class="bi bi-tools me-2"></i>Bảo Trì</span>
        </template>
        <div class="tab-content-inner">
          <!-- Maintenance Warning -->
          <el-alert
            v-if="config.maintenance.enabled"
            title="⚠️ Chế độ bảo trì đang BẬT — Khách hàng không thể truy cập hệ thống"
            type="error"
            show-icon
            :closable="false"
            class="mb-4"
          />

          <div class="config-section">
            <div class="section-title">
              <el-icon><SetUp /></el-icon>
              <span>Chế Độ Bảo Trì</span>
            </div>

            <div class="maintenance-master-toggle mb-4">
              <div class="d-flex align-items-center justify-content-between p-4 maintenance-card" :class="{ active: config.maintenance.enabled }">
                <div>
                  <div class="fw-800 fs-6 mb-1">Bật / Tắt Chế Độ Bảo Trì</div>
                  <div class="text-muted small">Khi bật, khách hàng sẽ thấy trang thông báo bảo trì thay vì website</div>
                </div>
                <el-switch v-model="config.maintenance.enabled" active-color="#ff4d4f" inactive-color="#28a745" style="--el-switch-on-color: #ff4d4f;" />
              </div>
            </div>

            <el-row :gutter="24">
              <el-col :span="24">
                <div class="form-group">
                  <label class="form-label">Thông Báo Bảo Trì (Hiển Thị Cho Khách)</label>
                  <el-input
                    v-model="config.maintenance.message"
                    type="textarea"
                    :rows="3"
                    placeholder="Hệ thống đang được bảo trì. Vui lòng quay lại sau. Xin lỗi vì sự bất tiện này."
                  />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">Thời Gian Kết Thúc Bảo Trì (dự kiến)</label>
                  <el-date-picker
                    v-model="config.maintenance.endTime"
                    type="datetime"
                    placeholder="Chọn thời gian kết thúc"
                    format="DD/MM/YYYY HH:mm"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    size="large"
                    class="w-100"
                  />
                </div>
              </el-col>
              <el-col :span="12">
                <div class="form-group">
                  <label class="form-label">IP Được Phép Truy Cập Khi Bảo Trì</label>
                  <el-input v-model="config.maintenance.allowedIPs" placeholder="VD: 127.0.0.1, 192.168.1.1" size="large" />
                  <div class="text-muted x-small mt-1">Phân cách bằng dấu phẩy</div>
                </div>
              </el-col>
            </el-row>
          </div>

          <div class="config-section">
            <div class="section-title">
              <el-icon><DataAnalysis /></el-icon>
              <span>Thông tin hệ thống</span>
            </div>
            <div class="sys-info-grid">
              <div class="sys-info-item">
                <span class="info-label">Phiên bản ứng dụng</span>
                <el-tag type="success" size="small">v2.0.0</el-tag>
              </div>
              <div class="sys-info-item">
                <span class="info-label">Môi trường</span>
                <el-tag type="warning" size="small">Production</el-tag>
              </div>
              <div class="sys-info-item">
                <span class="info-label">Cấu hình lần cuối lưu</span>
                <span class="info-value">{{ lastSaved || 'Chưa lưu' }}</span>
              </div>
              <div class="sys-info-item">
                <span class="info-label">Ngày hiện tại</span>
                <span class="info-value">{{ currentDate }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>

    </el-tabs>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Check, RefreshLeft, Message, Phone, Link, Clock,
  Van, Bell, User, Promotion, Shop, SetUp, DataAnalysis, DocumentDelete
} from '@element-plus/icons-vue';
import { getAllConfigs, saveAllConfigs } from '@/services/systemConfigService';
import useStore from '@/app/store/index';

const { loadSystemConfig: reloadStoreConfig } = useStore();

const vietqrBanks = [
  { code: 'MB', name: 'MBBank', bin: '970422' },
  { code: 'VCB', name: 'Vietcombank', bin: '970436' },
  { code: 'ICB', name: 'Viettinbank', bin: '970415' },
  { code: 'BIDV', name: 'BIDV', bin: '970418' },
  { code: 'ACB', name: 'ACB', bin: '970416' },
  { code: 'TCB', name: 'Techcombank', bin: '970407' },
  { code: 'VBA', name: 'Agribank', bin: '970405' },
  { code: 'STB', name: 'Sacombank', bin: '970403' },
  { code: 'TPB', name: 'TPBank', bin: '970423' },
  { code: 'VPB', name: 'VPBank', bin: '970432' },
];

const activeTab = ref('store');
const saving = ref(false);
const loading = ref(false);
const lastSaved = ref('');

const defaultConfig = {
  store: {
    name: 'Sunny Store',
    slogan: 'Chất lượng tạo nên sự khác biệt',
    email: 'contact@sunny.vn',
    phone: '0900 000 000',
    address: '',
    website: 'https://sunny.vn',
    currency: 'VND',
    openTime: '08:00',
    closeTime: '22:00',
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    onlineOnly: true,
  },
  shipping: {
    defaultFee: 30000,
    freeThreshold: 500000,
    estimatedDays: 3,
    maxWeight: 30,
    freeShippingEnabled: true,
    codEnabled: true,
    bankingEnabled: true,
    bankId: 'MB',
    bankAccountNo: '0368913982',
    bankAccountName: 'NGUYEN HUNG NGUYEN',
    returnDays: 7,
    returnPolicy: 'Đổi trả trong vòng 7 ngày kể từ ngày nhận hàng. Sản phẩm phải còn nguyên vẹn, chưa qua sử dụng.',
  },
  seo: {
    metaTitle: 'Sunny Store - Mua sắm thông minh',
    metaDescription: 'Sunny Store cung cấp các sản phẩm chất lượng cao với giá cả hợp lý.',
    keywords: ['sunny store', 'mua sắm', 'thời trang'],
    googleAnalyticsId: '',
    facebookPixelId: '',
    robotsIndexing: true,
    autoSitemap: true,
  },
  notifications: {
    fromEmail: 'noreply@sunny.vn',
    fromName: 'Sunny Store',
    adminEmail: 'admin@sunny.vn',
    orderConfirmEmail: true,
    orderStatusEmail: true,
    newReviewNotif: true,
    newOrderNotif: true,
    lowStockAlert: true,
    lowStockThreshold: 5,
  },
  maintenance: {
    enabled: false,
    message: 'Hệ thống đang được bảo trì. Vui lòng quay lại sau. Xin lỗi vì sự bất tiện này.',
    endTime: null,
    allowedIPs: '127.0.0.1',
  },
};

const config = ref(JSON.parse(JSON.stringify(defaultConfig)));

const currentDate = computed(() => {
  return new Date().toLocaleDateString('vi-VN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
});

// ===== Helper: convert flat string map from API to typed config object =====
const parseGroupConfig = (groupName, rawMap) => {
  if (!rawMap) return defaultConfig[groupName] || {};
  const defaults = defaultConfig[groupName] || {};
  const result = { ...defaults };

  for (const [key, val] of Object.entries(rawMap)) {
    const defVal = defaults[key];
    if (defVal === undefined || defVal === null) {
      result[key] = val;
    } else if (typeof defVal === 'boolean') {
      result[key] = val === 'true';
    } else if (typeof defVal === 'number') {
      result[key] = val !== '' ? Number(val) : defVal;
    } else if (Array.isArray(defVal)) {
      try { result[key] = val ? JSON.parse(val) : defVal; } catch { result[key] = defVal; }
    } else {
      result[key] = val;
    }
  }
  return result;
};

// ===== Helper: flatten typed config to String map for API =====
const flattenGroupConfig = (groupConfig) => {
  const result = {};
  for (const [key, val] of Object.entries(groupConfig)) {
    if (val === null || val === undefined) {
      result[key] = '';
    } else if (Array.isArray(val)) {
      result[key] = JSON.stringify(val);
    } else {
      result[key] = String(val);
    }
  }
  return result;
};

// ===== Load config from backend API =====
const loadConfig = async () => {
  loading.value = true;
  try {
    const data = await getAllConfigs();
    // If backend returns empty (first time), use defaults
    if (!data || Object.keys(data).length === 0) {
      config.value = JSON.parse(JSON.stringify(defaultConfig));
      return;
    }
    const merged = {};
    for (const groupName of Object.keys(defaultConfig)) {
      merged[groupName] = parseGroupConfig(groupName, data[groupName]);
    }
    config.value = merged;
    lastSaved.value = new Date().toLocaleString('vi-VN');
  } catch (e) {
    console.warn('Backend not available, using defaults:', e.message);
    config.value = JSON.parse(JSON.stringify(defaultConfig));
  } finally {
    loading.value = false;
  }
};

// ===== Save all configs to backend API =====
const saveAllConfig = async () => {
  saving.value = true;
  try {
    // Ensure account name is uppercase
    if (config.value.shipping.bankAccountName) {
      config.value.shipping.bankAccountName = config.value.shipping.bankAccountName.toUpperCase();
    }
    
    // Convert typed config to flat string maps for backend
    const payload = {};
    for (const [groupName, groupData] of Object.entries(config.value)) {
      payload[groupName] = flattenGroupConfig(groupData);
    }
    await saveAllConfigs(payload);
    // Reload store config to update UI globally (e.g. SEO tags in App.vue)
    await reloadStoreConfig();
    lastSaved.value = new Date().toLocaleString('vi-VN');
    ElMessage({
      message: 'Lưu cấu hình thành công!',
      type: 'success',
      duration: 3000,
    });
  } catch (e) {
    console.error('Save config error:', e);
    ElMessage.error('Có lỗi xảy ra khi lưu cấu hình: ' + (e.response?.data?.message || e.message));
  } finally {
    saving.value = false;
  }
};

// ===== Reset to defaults (does not save to backend) =====
const resetConfig = async () => {
  try {
    await ElMessageBox.confirm(
      'Bạn có chắc chắn muốn đặt lại tất cả cấu hình về mặc định?',
      'Xác nhận đặt lại',
      {
        confirmButtonText: 'Đặt lại',
        cancelButtonText: 'Huỷ',
        type: 'warning',
      }
    );
    config.value = JSON.parse(JSON.stringify(defaultConfig));
    ElMessage.info('Đã đặt lại cấu hình về mặc định. Nhấn "Lưu Cấu Hình" để lưu thay đổi.');
  } catch {
    // cancelled
  }
};

onMounted(() => {
  loadConfig();
});
</script>



<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

.sys-config-page {
  font-family: 'Plus Jakarta Sans', sans-serif;
  color: #1a1a1a;
}

.page-title {
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #1a1a1a;
}

.page-subtitle {
  font-size: 0.85rem;
  letter-spacing: 0.03em;
}

.save-btn {
  background: #1a1a1a !important;
  border-color: #1a1a1a !important;
  font-weight: 700;
  padding: 0 24px;
}

.save-btn:hover {
  background: #333 !important;
  border-color: #333 !important;
}

/* Tabs */
.config-tabs {
  border-radius: 16px;
  border: 1px solid #eee !important;
  box-shadow: 0 4px 24px rgba(0,0,0,0.04);
}

:deep(.el-tabs__header) {
  background: #f8f9fa;
  border-bottom: 1px solid #eee !important;
  border-radius: 16px 16px 0 0;
  padding: 8px 8px 0;
}

:deep(.el-tabs__item) {
  font-family: 'Plus Jakarta Sans', sans-serif !important;
  font-weight: 600;
  font-size: 0.85rem;
  color: #888;
  height: 48px;
  border-radius: 10px 10px 0 0 !important;
  transition: all 0.2s ease;
}

:deep(.el-tabs__item.is-active) {
  color: #1a1a1a !important;
  background: white;
  font-weight: 700;
}

:deep(.el-tabs__item:hover) {
  color: #1a1a1a;
}

:deep(.el-tabs__content) {
  padding: 0;
}

.tab-label {
  display: flex;
  align-items: center;
}

.tab-content-inner {
  padding: 32px;
}

/* Config Sections */
/* Online Only Toggle */
.online-only-hero-toggle {
  background: #f8f9fa;
  border: 1px solid #eee;
  transition: all 0.3s;
}

.online-only-hero-toggle.is-online {
  background: #e6f7ff;
  border-color: #91d5ff;
}

.toggle-icon-lux {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: #1a1a1a;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.is-online .toggle-icon-lux {
  background: #28a745;
  color: white;
}

.section-disabled {
  opacity: 0.6;
  pointer-events: none;
  filter: grayscale(0.5);
  position: relative;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1rem;
  font-weight: 800;
  color: #1a1a1a;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f5f5f5;
  letter-spacing: -0.01em;
}

.section-title .el-icon {
  font-size: 1.1rem;
  color: #28a745;
}

/* Form */
.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
  color: #555;
  margin-bottom: 8px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.required {
  color: #ff4d4f;
}

.char-count {
  font-size: 0.7rem;
  color: #aaa;
}

.char-hint {
  font-size: 0.72rem;
  margin-top: 4px;
}

.w-100 {
  width: 100%;
}

/* Toggle Groups */
.toggle-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.toggle-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  transition: all 0.2s ease;
}

.toggle-item:hover {
  background: #f5f5f5;
}

.toggle-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.toggle-label {
  font-size: 0.85rem;
  font-weight: 700;
  color: #1a1a1a;
}

.toggle-desc {
  font-size: 0.75rem;
  color: #888;
}

/* Maintenance card */
.maintenance-card {
  border: 2px solid #eee;
  border-radius: 14px;
  background: #fafafa;
  transition: all 0.3s ease;
}

.maintenance-card.active {
  border-color: #ff4d4f;
  background: rgba(255, 77, 79, 0.03);
}

/* System Info */
.sys-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.sys-info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 10px;
}

.info-label {
  font-size: 0.8rem;
  color: #888;
  font-weight: 600;
}

.info-value {
  font-size: 0.8rem;
  color: #1a1a1a;
  font-weight: 700;
}

.fs-6 { font-size: 1rem; }
.fw-800 { font-weight: 800; }
.x-small { font-size: 0.65rem; }
.text-danger { color: #ff4d4f; }
.text-muted { color: #888; }
</style>
