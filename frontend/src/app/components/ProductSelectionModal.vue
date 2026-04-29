<template>
  <div class="modal fade" :class="{ 'show d-block': show }" id="productSelectionModal" tabindex="-1" aria-labelledby="productSelectionModalLabel" aria-hidden="true" :style="show ? { backgroundColor: 'rgba(0,0,0,0.5)' } : {}">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header border-0 pb-0">
          <button type="button" class="btn-close shadow-none" @click="$emit('close')" aria-label="Close"></button>
        </div>
        <div class="modal-body pt-0">
          <div v-if="loading" class="text-center py-5">
            <div class="spinner-border text-sunny" role="status">
              <span class="visually-hidden">Đang tải...</span>
            </div>
          </div>
          <div v-else-if="product" class="product-selection-content">
            <!-- Product Brief -->
            <div class="d-flex gap-3 mb-4">
              <div class="product-img-wrapper rounded overflow-hidden shadow-sm" style="width: 120px; height: 120px;">
                <img :src="product.images?.find(img => img.isPrimary)?.imageUrl || product.images?.[0]?.imageUrl || 'https://via.placeholder.com/120'" 
                     class="w-100 h-100 object-fit-cover" :alt="product.name">
              </div>
              <div class="product-info flex-grow-1">
                <h5 class="fw-bold text-sunny mb-1">{{ product.name }}</h5>
                <div class="d-flex align-items-center gap-2 mb-2">
                  <span class="fs-5 fw-bold text-danger">{{ formatPrice(currentPrice) }}</span>
                  <span v-if="product.salePrice" class="text-muted text-decoration-line-through small">{{ formatPrice(product.price) }}</span>
                </div>
                <div class="stock-info small text-muted">
                  Kho: <span :class="currentStock > 0 ? 'text-success' : 'text-danger'">{{ currentStock }}</span>
                </div>
              </div>
            </div>

            <!-- Color Selection -->
            <div v-if="colors.length > 0" class="selection-group mb-3">
              <h6 class="fw-bold mb-2">Màu sắc</h6>
              <div class="d-flex flex-wrap gap-2">
                <button 
                  v-for="color in colors" 
                  :key="color"
                  @click="selectedColor = color"
                  class="btn btn-sm px-3 rounded-pill transition-all"
                  :class="selectedColor === color ? 'btn-sunny' : 'btn-outline-secondary'"
                >
                  {{ color }}
                </button>
              </div>
            </div>

            <!-- Size Selection -->
            <div v-if="sizes.length > 0" class="selection-group mb-3">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0">Kích thước</h6>
                <router-link to="/size-guide" class="small text-decoration-none" @click="$emit('close')">Hướng dẫn chọn size</router-link>
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button 
                  v-for="size in sizes" 
                  :key="size"
                  @click="selectedSize = size"
                  class="btn btn-sm px-3 rounded-pill transition-all"
                  :class="selectedSize === size ? 'btn-sunny' : 'btn-outline-secondary'"
                  :disabled="!isSizeAvailable(size)"
                >
                  {{ size }}
                </button>
              </div>
            </div>

            <!-- Quantity Selection -->
            <div class="selection-group mb-4">
              <div class="d-flex align-items-center justify-content-between">
                <h6 class="fw-bold mb-0">Số lượng</h6>
                <div class="quantity-controls d-flex align-items-center bg-light rounded-pill p-1">
                  <button @click="quantity > 1 && quantity--" class="btn btn-sm rounded-circle shadow-none">
                    <i class="bi bi-dash"></i>
                  </button>
                  <input type="number" v-model.number="quantity" class="form-control form-control-sm border-0 bg-transparent text-center fw-bold shadow-none" style="width: 50px;" min="1" :max="currentStock">
                  <button @click="quantity < currentStock && quantity++" class="btn btn-sm rounded-circle shadow-none">
                    <i class="bi bi-plus"></i>
                  </button>
                </div>
              </div>
            </div>

            <!-- Add to Cart Button -->
            <button 
              @click="handleAddToCart"
              class="btn btn-sunny w-100 py-2 fw-bold text-uppercase rounded-pill shadow-sm"
              :disabled="isAddDisabled"
            >
              <i class="bi bi-cart-plus me-2"></i>Thêm vào giỏ hàng
            </button>
          </div>
          <div v-else class="text-center py-5">
            <p class="text-muted">Không tải được thông tin sản phẩm.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import axios from '../../utils/axios.js';
import useStore from '../store/index';
import Swal from 'sweetalert2';

const props = defineProps({
  productSlug: {
    type: String,
    required: true
  },
  show: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'added']);

const { addToCart } = useStore();

const product = ref(null);
const loading = ref(false);
const selectedColor = ref(null);
const selectedSize = ref(null);
const quantity = ref(1);

const fetchProductDetails = async () => {
  if (!props.productSlug) return;
  loading.value = true;
  try {
    const response = await axios.get(`/products/${props.productSlug}`);
    product.value = response.data;
    
    // Auto-select first color if available
    if (colors.value.length > 0) {
      selectedColor.value = colors.value[0];
    }
  } catch (error) {
    console.error('Failed to fetch product details:', error);
    toast.error('Không thể tải thông tin sản phẩm');
  } finally {
    loading.value = false;
  }
};

watch(() => props.show, (newVal) => {
  if (newVal) {
    fetchProductDetails();
    quantity.value = 1;
    selectedColor.value = null;
    selectedSize.value = null;
  }
});

const colors = computed(() => {
  if (!product.value?.variants) return [];
  return [...new Set(product.value.variants.map(v => v.color))].filter(Boolean);
});

const sizes = computed(() => {
  if (!product.value?.variants) return [];
  // If color is selected, show sizes for that color, else show all unique sizes
  const relevantVariants = selectedColor.value 
    ? product.value.variants.filter(v => v.color === selectedColor.value)
    : product.value.variants;
  return [...new Set(relevantVariants.map(v => v.size))].filter(Boolean);
});

const currentVariant = computed(() => {
  if (!product.value?.variants) return null;
  return product.value.variants.find(v => 
    (!selectedColor.value || v.color === selectedColor.value) && 
    (!selectedSize.value || v.size === selectedSize.value)
  );
});

const currentPrice = computed(() => {
  if (currentVariant.value) {
    return currentVariant.value.salePrice || currentVariant.value.price;
  }
  return product.value?.salePrice || product.value?.price || 0;
});

const currentStock = computed(() => {
  if (currentVariant.value) {
    return currentVariant.value.stockQuantity;
  }
  return product.value?.variants?.reduce((acc, v) => acc + (v.stockQuantity || 0), 0) || 0;
});

const isSizeAvailable = (size) => {
  if (!product.value?.variants) return false;
  if (!selectedColor.value) return true;
  return product.value.variants.some(v => v.color === selectedColor.value && v.size === size && v.stockQuantity > 0);
};

const isAddDisabled = computed(() => {
  if (loading.value || !product.value) return true;
  if (colors.value.length > 0 && !selectedColor.value) return true;
  if (sizes.value.length > 0 && !selectedSize.value) return true;
  if (currentStock.value <= 0) return true;
  return false;
});

const handleAddToCart = () => {
  const success = addToCart(
    {
      ...product.value,
      price: currentPrice.value,
      imageUrl: product.value.images?.find(img => img.isPrimary)?.imageUrl || product.value.images?.[0]?.imageUrl
    }, 
    quantity.value, 
    selectedSize.value, 
    selectedColor.value
  );

  if (success) {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Đã thêm vào giỏ hàng',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true
    });
    emit('added');
    emit('close');
  }
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};
</script>

<style scoped>
.modal.show {
  display: block;
}

.btn-sunny {
  background-color: #FB8C00;
  border-color: #FB8C00;
  color: white;
}

.btn-sunny:hover {
  background-color: #F57C00;
  border-color: #F57C00;
  color: white;
}

.btn-outline-secondary:hover {
  background-color: #f8f9fa;
  color: #6c757d;
  border-color: #6c757d;
}

.text-sunny {
  color: #FB8C00;
}

.transition-all {
  transition: all 0.2s ease-in-out;
}

.selection-group button {
  font-size: 0.85rem;
}

.quantity-controls input::-webkit-outer-spin-button,
.quantity-controls input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.product-img-wrapper img {
  transition: transform 0.3s ease;
}

.product-img-wrapper:hover img {
  transform: scale(1.1);
}
</style>
