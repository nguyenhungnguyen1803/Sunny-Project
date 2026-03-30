<template>
  <div class="size-guide-content">
    <!-- Quần áo -->
    <section v-if="type === 'clothing'" class="content-section" aria-live="polite">
      <h2 class="section-heading h5 fw-semibold mb-3">Bảng size quần áo</h2>
      <p class="text-muted small mb-3">
        So sánh số đo của bạn với bảng dưới đây. Các khoảng số đo
        {{ unit === 'cm' ? 'tính bằng centimet (cm)' : 'đã quy đổi sang inch' }}.
      </p>
      <SizeTable :columns="clothingColumns" :rows="clothingRowsFormatted" class="mb-4" />

      <div class="row g-4 mb-4">
        <div class="col-md-6">
          <MeasurementGuide
            title="Cách đo vòng ngực / eo / mông"
            :steps="[
              'Đứng thẳng, thả lỏng, thở bình thường.',
              'Vòng ngực: đo vòng ngang qua điểm nổi nhất của ngực.',
              'Vòng eo: đo vòng nhỏ nhất giữa hông và xương sườn.',
              'Vòng mông: đo vòng ngang qua điểm nổi nhất của mông.',
            ]"
          >
            <template #illustration>
              <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <ellipse cx="100" cy="38" rx="22" ry="26" fill="none" stroke="#a1a1aa" stroke-width="2" />
                <path d="M100 64 L100 200" stroke="#a1a1aa" stroke-width="2" />
                <path d="M100 90 L60 120 L55 200" fill="none" stroke="#a1a1aa" stroke-width="2" />
                <path d="M100 90 L140 120 L145 200" fill="none" stroke="#a1a1aa" stroke-width="2" />
                <ellipse cx="100" cy="95" rx="38" ry="12" fill="none" stroke="#c9a227" stroke-width="2" stroke-dasharray="4 3" />
                <text x="145" y="92" fill="#b8860b" font-size="10" font-family="system-ui,sans-serif">Ngực</text>
                <ellipse cx="100" cy="125" rx="32" ry="10" fill="none" stroke="#c9a227" stroke-width="2" stroke-dasharray="4 3" />
                <text x="145" y="128" fill="#b8860b" font-size="10" font-family="system-ui,sans-serif">Eo</text>
                <ellipse cx="100" cy="158" rx="40" ry="14" fill="none" stroke="#c9a227" stroke-width="2" stroke-dasharray="4 3" />
                <text x="145" y="162" fill="#b8860b" font-size="10" font-family="system-ui,sans-serif">Mông</text>
              </svg>
            </template>
          </MeasurementGuide>
        </div>
        <div class="col-md-6">
          <MeasurementGuide
            title="Chiều cao & cân nặng"
            :steps="[
              'Chiều cao: đo từ đỉnh đầu đến gót chân, lưng và gót sát tường.',
              'Cân nặng: cân buổi sáng, sau khi vệ sinh cá nhân.',
              'Nếu số đo nằm giữa hai size, ưu tiên phần nào ôm sát hơn với form bạn mong muốn.',
            ]"
          >
            <template #illustration>
              <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect x="70" y="20" width="60" height="160" rx="8" fill="#f4f4f5" stroke="#d4d4d8" />
                <line x1="40" y1="40" x2="160" y2="40" stroke="#c9a227" stroke-width="2" />
                <text x="100" y="35" text-anchor="middle" fill="#71717a" font-size="11" font-family="system-ui,sans-serif">Chiều cao</text>
                <rect x="85" y="150" width="30" height="20" rx="4" fill="#e4e4e7" />
                <text x="100" y="195" text-anchor="middle" fill="#71717a" font-size="10" font-family="system-ui,sans-serif">Cân nặng</text>
              </svg>
            </template>
          </MeasurementGuide>
        </div>
      </div>

      <div class="callout-note rounded-3 p-3 p-md-4">
        <h3 class="h6 fw-semibold mb-2">Ghi chú form &amp; chọn size</h3>
        <ul class="mb-0 small text-muted ps-3">
          <li class="mb-1">
            <strong class="text-body">Form rộng / oversize:</strong> có thể chọn lên 1 size nếu bạn thích phồng thoải mái.
          </li>
          <li class="mb-1">
            <strong class="text-body">Form chật / ôm:</strong> nếu số đo gần giới hạn trên của size, cân nhắc size lớn hơn.
          </li>
          <li>
            Chất liệu co giãn (spandex, rib) thường dễ chịu hơn khi nằm giữa hai size so với vải cứng.
          </li>
        </ul>
      </div>
    </section>

    <!-- Giày -->
    <section v-else-if="type === 'shoes'" class="content-section" aria-live="polite">
      <h2 class="section-heading h5 fw-semibold mb-3">Bảng quy đổi size giày</h2>
      <p class="text-muted small mb-3">
        Đối chiếu size EU / US / UK với chiều dài bàn chân (cm). Cột CM là độ dài tối đa gợi ý cho từng size.
      </p>
      <SizeTable :columns="shoeColumns" :rows="shoeRowsFormatted" class="mb-4" />

      <MeasurementGuide
        title="Cách đo chiều dài bàn chân"
        :steps="[
          'Đặt giấy sát tường, đứng chân trần, gót chân chạm tường.',
          'Đánh dấu điểm xa nhất ở ngón dài nhất.',
          'Đo khoảng cách từ gót đến điểm đánh dấu bằng thước kẻ.',
          'Đo cả hai chân và lấy số lớn hơn để chọn size.',
        ]"
      >
        <template #illustration>
          <svg viewBox="0 0 280 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="20" y="50" width="200" height="50" rx="4" fill="#fafafa" stroke="#d4d4d8" />
            <path d="M30 85 Q80 60 130 70 T220 75 L220 95 Q150 100 80 95 Z" fill="#f4f4f5" stroke="#a1a1aa" stroke-width="2" />
            <line x1="30" y1="105" x2="220" y2="105" stroke="#c9a227" stroke-width="2" />
            <text x="125" y="118" text-anchor="middle" fill="#b8860b" font-size="11" font-family="system-ui,sans-serif">Chiều dài bàn chân</text>
          </svg>
        </template>
      </MeasurementGuide>

      <div class="callout-note rounded-3 p-3 p-md-4 mt-4">
        <h3 class="h6 fw-semibold mb-2">Chân rộng / hẹp</h3>
        <p class="small text-muted mb-2">
          <strong class="text-body">Chân rộng / mu cao:</strong> ưu tiên size có phần đế ghi “Wide” hoặc chọn lớn hơn nửa size nếu form giày ôm mũi.
        </p>
        <p class="small text-muted mb-0">
          <strong class="text-body">Chân hẹp:</strong> có thể cần thêm đệm lót gót hoặc chọn form giày có dây buộc để ôm chắc hơn.
        </p>
      </div>
    </section>


  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import SizeTable from './SizeTable.vue';
import MeasurementGuide from './MeasurementGuide.vue';
import { useSizeUnit } from '../../composables/useSizeUnit';

const props = defineProps({
  type: { type: String, required: true },
  unit: { type: String, required: true },
});

const unitRef = computed(() => props.unit);
const { rangeCm, singleCm, lenLabel } = useSizeUnit(unitRef);



/* --- Quần áo: số đo gốc (cm) --- */
const clothingRaw = [
  { size: 'XS', h: [150, 158], w: [42, 48], chest: [80, 84], waist: [62, 66], hip: [84, 88] },
  { size: 'S', h: [155, 165], w: [46, 54], chest: [84, 88], waist: [66, 70], hip: [88, 92] },
  { size: 'M', h: [160, 170], w: [52, 60], chest: [88, 92], waist: [70, 74], hip: [92, 96] },
  { size: 'L', h: [165, 175], w: [58, 68], chest: [92, 96], waist: [74, 78], hip: [96, 100] },
  { size: 'XL', h: [170, 180], w: [66, 76], chest: [96, 100], waist: [78, 82], hip: [100, 104] },
];

const clothingColumns = computed(() => [
  { key: 'size', label: 'Size', tooltip: 'Ký hiệu size chuẩn shop' },
  { key: 'height', label: `Chiều cao ${lenLabel.value}`, tooltip: 'Khoảng chiều cao phù hợp' },
  { key: 'weight', label: 'Cân nặng (kg)', tooltip: 'Tham khảo — cân nặng phân bố khác nhau' },
  { key: 'chest', label: `Vòng ngực ${lenLabel.value}`, tooltip: 'Đo ngang điểm nổi nhất' },
  { key: 'waist', label: `Vòng eo ${lenLabel.value}`, tooltip: 'Đo vòng nhỏ nhất thân' },
  { key: 'hip', label: `Vòng mông ${lenLabel.value}`, tooltip: 'Đo ngang điểm nổi nhất mông' },
]);

const clothingRowsFormatted = computed(() =>
  clothingRaw.map((r) => ({
    size: r.size,
    height: rangeCm(r.h[0], r.h[1]),
    weight: `${r.w[0]}–${r.w[1]}`,
    chest: rangeCm(r.chest[0], r.chest[1]),
    waist: rangeCm(r.waist[0], r.waist[1]),
    hip: rangeCm(r.hip[0], r.hip[1]),
  }))
);

/* --- Giày --- */
const shoeRaw = [
  { eu: '35', us: '5', uk: '3', cm: 22.5 },
  { eu: '36', us: '5.5', uk: '3.5', cm: 23 },
  { eu: '37', us: '6', uk: '4', cm: 23.5 },
  { eu: '38', us: '7', uk: '5', cm: 24 },
  { eu: '39', us: '8', uk: '6', cm: 24.5 },
  { eu: '40', us: '8.5', uk: '6.5', cm: 25 },
  { eu: '41', us: '9', uk: '7', cm: 25.5 },
  { eu: '42', us: '10', uk: '8', cm: 26 },
  { eu: '43', us: '10.5', uk: '8.5', cm: 26.5 },
  { eu: '44', us: '11', uk: '9', cm: 27 },
];

const shoeColumns = computed(() => [
  { key: 'eu', label: 'EU', tooltip: 'Size châu Âu' },
  { key: 'us', label: 'US', tooltip: 'Size Mỹ' },
  { key: 'uk', label: 'UK', tooltip: 'Size Anh' },
  {
    key: 'cm',
    label: props.unit === 'cm' ? 'CM (chiều dài chân)' : 'Inch (chiều dài chân)',
    tooltip: 'Chiều dài bàn chân gợi ý',
  },
]);

const shoeRowsFormatted = computed(() =>
  shoeRaw.map((r) => ({
    eu: r.eu,
    us: r.us,
    uk: r.uk,
    cm: singleCm(r.cm),
  }))
);


</script>

<style scoped>
.content-section {
  animation: fadeIn 0.25s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.section-heading {
  color: #18181b;
}

.callout-note {
  background: #fafaf9;
  border: 1px solid #e8e8e8;
}


</style>
