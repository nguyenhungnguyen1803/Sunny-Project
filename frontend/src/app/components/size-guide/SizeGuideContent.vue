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

    <!-- Phụ kiện -->
    <section v-else class="content-section" aria-live="polite">
      <h2 class="section-heading h5 fw-semibold mb-2">Phụ kiện — chọn loại</h2>
      <p class="text-muted small mb-3">Mỗi loại có cách đo riêng. Chọn tab bên dưới để xem bảng và hướng dẫn.</p>

      <div class="accessory-tabs btn-group flex-wrap mb-4" role="tablist">
        <button
          v-for="tab in accessoryTabs"
          :key="tab.id"
          type="button"
          class="btn btn-sm px-3 py-2"
          :class="accessoryKind === tab.id ? 'btn-sg-active' : 'btn-outline-secondary'"
          role="tab"
          :aria-selected="accessoryKind === tab.id"
          @click="accessoryKind = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Mũ -->
      <template v-if="accessoryKind === 'hat'">
        <h3 class="h6 fw-semibold mb-2">Mũ — vòng đầu</h3>
        <SizeTable :columns="hatColumns" :rows="hatRowsFormatted" class="mb-4" />
        <MeasurementGuide
          title="Đo vòng đầu (chu vi)"
          :steps="[
            'Dùng thước dây quanh trán và phía sau đầu, nơi mũ thường nằm.',
            'Giữ thước vừa khít, không siết quá chặt.',
            'Lặp lại 2–3 lần và lấy trung bình.',
          ]"
        >
          <template #illustration>
            <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <ellipse cx="100" cy="75" rx="70" ry="58" fill="none" stroke="#a1a1aa" stroke-width="2" />
              <ellipse cx="100" cy="75" rx="62" ry="50" fill="none" stroke="#c9a227" stroke-width="2" stroke-dasharray="5 4" />
              <text x="100" y="145" text-anchor="middle" fill="#b8860b" font-size="11" font-family="system-ui,sans-serif">Vòng đầu</text>
            </svg>
          </template>
        </MeasurementGuide>
      </template>

      <!-- Thắt lưng -->
      <template v-else-if="accessoryKind === 'belt'">
        <h3 class="h6 fw-semibold mb-2">Thắt lưng — vòng eo</h3>
        <SizeTable :columns="beltColumns" :rows="beltRowsFormatted" class="mb-4" />
        <MeasurementGuide
          title="Đo vòng eo cho thắt lưng"
          :steps="[
            'Luồn thước dây qua vòng quần tại vị trí bạn thường đeo thắt lưng.',
            'Vừa vặn: có thể xỏ 1–2 ngón tay giữa thước và da.',
            'Đối chiếu với bảng để chọn size dây (thường tính theo cm từ đầu khóa đến lỗ hay tổng chiều dài — xem mô tả sản phẩm).',
          ]"
        >
          <template #illustration>
            <svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <ellipse cx="110" cy="55" rx="85" ry="35" fill="none" stroke="#c9a227" stroke-width="2" stroke-dasharray="6 4" />
              <rect x="60" y="45" width="100" height="24" rx="6" fill="#f4f4f5" stroke="#d4d4d8" />
              <text x="110" y="110" text-anchor="middle" fill="#71717a" font-size="11" font-family="system-ui,sans-serif">Vòng eo tại vị trí đeo thắt</text>
            </svg>
          </template>
        </MeasurementGuide>
      </template>

      <!-- Nhẫn -->
      <template v-else>
        <h3 class="h6 fw-semibold mb-2">Nhẫn — đường kính &amp; ngón tay</h3>
        <SizeTable :columns="ringColumns" :rows="ringRowsFormatted" class="mb-4" />
        <MeasurementGuide
          title="Đo size nhẫn"
          :steps="[
            'Đo đường kính trong của nhẫn vừa vặn (bằng thước kẹp) hoặc quấn chỉ rồi đo chiều dài đoạn chỉ.',
            'Đo tại đầu ngón tay (thường là ngón áp út hoặc ngón nhẫn).',
            'Đo vào cuối ngày khi ngón tay hơi sưng nhẹ để tránh nhẫn chật.',
          ]"
        >
          <template #illustration>
            <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <circle cx="100" cy="70" r="40" fill="none" stroke="#a1a1aa" stroke-width="2" />
              <line x1="100" y1="70" x2="130" y2="70" stroke="#c9a227" stroke-width="2" />
              <text x="115" y="64" text-anchor="middle" fill="#b8860b" font-size="10" font-family="system-ui,sans-serif">Ø</text>
              <text x="100" y="125" text-anchor="middle" fill="#71717a" font-size="10" font-family="system-ui,sans-serif">Đường kính trong (mm)</text>
            </svg>
          </template>
        </MeasurementGuide>
      </template>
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

const accessoryKind = ref('hat');
const accessoryTabs = [
  { id: 'hat', label: 'Mũ' },
  { id: 'belt', label: 'Thắt lưng' },
  { id: 'ring', label: 'Nhẫn' },
];

watch(
  () => props.type,
  (t) => {
    if (t === 'accessories') accessoryKind.value = 'hat';
  }
);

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

/* --- Mũ --- */
const hatRaw = [
  { label: 'S', head: [54, 55] },
  { label: 'M', head: [56, 57] },
  { label: 'L', head: [58, 59] },
  { label: 'XL', head: [60, 61] },
];

const hatColumns = computed(() => [
  { key: 'label', label: 'Size mũ', tooltip: 'Mã size Sunny' },
  { key: 'head', label: `Vòng đầu ${lenLabel.value}`, tooltip: 'Chu vi đầu đo bằng thước dây' },
]);

const hatRowsFormatted = computed(() =>
  hatRaw.map((r) => ({
    label: r.label,
    head: rangeCm(r.head[0], r.head[1]),
  }))
);

/* --- Thắt lưng --- */
const beltRaw = [
  { label: '80', waist: [72, 76] },
  { label: '85', waist: [77, 81] },
  { label: '90', waist: [82, 86] },
  { label: '95', waist: [87, 91] },
  { label: '100', waist: [92, 96] },
];

const beltColumns = computed(() => [
  { key: 'label', label: 'Size dây (cm)', tooltip: 'Thường là chiều dài từ đầu khóa đến lỗ giữa' },
  { key: 'waist', label: `Vòng eo phù hợp ${lenLabel.value}`, tooltip: 'Khoảng số đo eo' },
]);

const beltRowsFormatted = computed(() =>
  beltRaw.map((r) => ({
    label: r.label,
    waist: rangeCm(r.waist[0], r.waist[1]),
  }))
);

/* --- Nhẫn --- */
const ringRaw = [
  { eu: '48', diam: 15.3, circumMm: [48, 49] },
  { eu: '50', diam: 15.9, circumMm: [50, 51] },
  { eu: '52', diam: 16.5, circumMm: [52, 53] },
  { eu: '54', diam: 17.2, circumMm: [54, 55] },
  { eu: '56', diam: 17.8, circumMm: [56, 57] },
];

const ringColumns = computed(() => [
  { key: 'eu', label: 'Size EU nhẫn', tooltip: 'Quy ước phổ biến tại shop' },
  { key: 'diam', label: 'Đường kính trong (mm)', tooltip: 'Đo đường kính trong của nhẫn' },
  {
    key: 'finger',
    label: `Chu vi ngón ${lenLabel.value}`,
    tooltip: 'Khoảng chu vi ngón tương ứng — nên đo trực tiếp bằng thước dây',
  },
]);

const ringRowsFormatted = computed(() =>
  ringRaw.map((r) => ({
    eu: r.eu,
    diam: String(r.diam),
    finger: rangeCm(r.circumMm[0] / 10, r.circumMm[1] / 10),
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

.accessory-tabs .btn {
  border-radius: 10px !important;
  margin: 0 0.35rem 0.35rem 0;
  border-color: #d4d4d8;
  color: #52525b;
  font-weight: 500;
}

.btn-sg-active {
  background: var(--sg-accent, #c9a227) !important;
  border-color: var(--sg-accent, #c9a227) !important;
  color: #fff !important;
}
</style>
