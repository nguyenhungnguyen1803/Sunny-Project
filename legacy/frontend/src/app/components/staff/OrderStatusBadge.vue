<template>
    <span class="order-status-badge" :class="statusClass">
        <i :class="statusIcon"></i>
        <span>{{ statusLabel }}</span>
    </span>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
    status: {
        type: String,
        required: true
    }
});

const statusConfig = {
    PROCESSING: {
        label: 'Chờ lấy hàng',
        class: 'status-processing',
        icon: 'bi bi-box-seam'
    },
    SHIPPING: {
        label: 'Đang giao hàng',
        class: 'status-shipping',
        icon: 'bi bi-truck'
    },
    DELIVERED: {
        label: 'Đã giao hàng',
        class: 'status-delivered',
        icon: 'bi bi-check-circle-fill'
    },
    RETURNED: {
        label: 'Đã hoàn trả',
        class: 'status-returned',
        icon: 'bi bi-arrow-return-left'
    },
    PENDING: {
        label: 'Chờ xử lý',
        class: 'status-pending',
        icon: 'bi bi-clock'
    },
    CANCELLED: {
        label: 'Đã hủy',
        class: 'status-cancelled',
        icon: 'bi bi-x-circle'
    }
};

const config = computed(() => statusConfig[props.status] || {
    label: props.status,
    class: 'status-default',
    icon: 'bi bi-question-circle'
});

const statusLabel = computed(() => config.value.label);
const statusClass = computed(() => config.value.class);
const statusIcon = computed(() => config.value.icon);
</script>

<style scoped>
.order-status-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    transition: all 0.3s ease;
}

.order-status-badge i {
    font-size: 1rem;
}

/* Processing - Yellow */
.status-processing {
    background: linear-gradient(135deg, rgba(255, 193, 7, 0.15) 0%, rgba(255, 193, 7, 0.05) 100%);
    border: 1px solid rgba(255, 193, 7, 0.3);
    color: #f59e0b;
}

/* Shipping - Blue */
.status-shipping {
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.05) 100%);
    border: 1px solid rgba(59, 130, 246, 0.3);
    color: #3b82f6;
}

/* Delivered - Green */
.status-delivered {
    background: linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(34, 197, 94, 0.05) 100%);
    border: 1px solid rgba(34, 197, 94, 0.3);
    color: #22c55e;
}

/* Returned - Red */
.status-returned {
    background: linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0.05) 100%);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #ef4444;
}

/* Pending - Gray */
.status-pending {
    background: linear-gradient(135deg, rgba(156, 163, 175, 0.15) 0%, rgba(156, 163, 175, 0.05) 100%);
    border: 1px solid rgba(156, 163, 175, 0.3);
    color: #6b7280;
}

/* Cancelled - Dark Red */
.status-cancelled {
    background: linear-gradient(135deg, rgba(127, 29, 29, 0.15) 0%, rgba(127, 29, 29, 0.05) 100%);
    border: 1px solid rgba(127, 29, 29, 0.3);
    color: #991b1b;
}

.status-default {
    background: linear-gradient(135deg, rgba(100, 116, 139, 0.15) 0%, rgba(100, 116, 139, 0.05) 100%);
    border: 1px solid rgba(100, 116, 139, 0.3);
    color: #64748b;
}

@media (max-width: 768px) {
    .order-status-badge {
        font-size: 0.7rem;
        padding: 0.4rem 0.8rem;
    }
}
</style>
