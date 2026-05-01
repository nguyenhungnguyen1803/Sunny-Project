import api from './axios';

const inventoryService = {
  // Get all inventory items
  async getInventory() {
    const response = await api.get('/staff/inventory');
    return response.data;
  },

  // Get low stock items
  async getLowStock() {
    const response = await api.get('/staff/inventory/low-stock');
    return response.data;
  },

  // Import stock
  async importStock({ variantId, quantity, reason }) {
    const response = await api.post('/staff/inventory/import', {
      variantId,
      quantity,
      reason
    });
    return response.data;
  },

  // Export stock
  async exportStock({ variantId, quantity, reason }) {
    const response = await api.post('/staff/inventory/export', {
      variantId,
      quantity,
      reason
    });
    return response.data;
  },

  // Get stock movements history
  async getMovements({ page = 0, size = 20 } = {}) {
    const response = await api.get('/staff/inventory/movements', {
      params: { page, size }
    });
    return response.data;
  },

  // Submit stock audit
  async submitAudit({ variantId, actualQuantity, reason }) {
    const response = await api.post('/staff/inventory/audit', {
      variantId,
      actualQuantity,
      reason
    });
    return response.data;
  },

  // Get audit history with advanced filters for admin
  async getAudits({ page = 0, size = 20, search = '', startDate = null, endDate = null, status = null, staffId = null, onlyDiscrepancy = false } = {}) {
    const params = { page, size };
    if (search) params.search = search;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    if (status) params.status = status;
    if (staffId) params.staffId = staffId;
    if (onlyDiscrepancy) params.onlyDiscrepancy = onlyDiscrepancy;

    const response = await api.get('/staff/inventory/audits', { params });
    return response.data;
  },

  // Admin audit approval
  async approveAudit(id) {
    const response = await api.post(`/staff/inventory/audit/${id}/approve`);
    return response.data;
  },

  // Admin audit rejection
  async rejectAudit(id, reason) {
    const response = await api.post(`/staff/inventory/audit/${id}/reject`, { reason });
    return response.data;
  },

  // Bulk approval
  async bulkApprove(ids) {
    const response = await api.post('/staff/inventory/audit/bulk-approve', ids);
    return response.data;
  },

  // Bulk rejection
  async bulkReject(ids, reason) {
    const response = await api.post('/staff/inventory/audit/bulk-reject', { ids, reason });
    return response.data;
  },

  // Get audit stats
  async getAuditStats() {
    const response = await api.get('/staff/inventory/audit/stats');
    return response.data;
  },

  // Get staff list for filter
  async getStaffList() {
    const response = await api.get('/staff/inventory/audit/staff-list');
    return response.data;
  },

  async submitDraftAudits(auditIds) {
    const response = await api.post('/staff/inventory/audit/submit', auditIds);
    return response.data;
  },

  async deleteDraftAudits(auditIds) {
    const response = await api.delete('/staff/inventory/audit', { data: auditIds });
    return response.data;
  },

  // Export audit template (XLSX)
  async exportAuditTemplate(variantIds) {
    const response = await api.post('/staff/inventory/audit/export-template', variantIds, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Import audits from Excel
  async importAudits(file) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/staff/inventory/audit/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Get sold variants
  async getSoldVariants(params) {
    const response = await api.get('/staff/inventory/sold-variants', { params });
    return response.data;
  },

  // Export sold variants
  async exportSoldVariants(params) {
    const response = await api.get('/staff/inventory/sold-variants/export', {
      params,
      responseType: 'blob'
    });
    return response.data;
  }
};

export default inventoryService;
