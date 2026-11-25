import { computed } from 'vue';

const CM_PER_IN = 2.54;

export function useSizeUnit(unitRef) {
  const unit = computed(() => unitRef.value);

  function cmToInStr(cm) {
    return (cm / CM_PER_IN).toFixed(1);
  }

  /** Format a numeric range in cm to display string */
  function rangeCm(minCm, maxCm) {
    if (unit.value === 'cm') {
      return `${minCm}–${maxCm}`;
    }
    return `${cmToInStr(minCm)}–${cmToInStr(maxCm)}`;
  }

  /** Single cm value for display (e.g. foot length) */
  function singleCm(cm) {
    if (unit.value === 'cm') {
      return String(cm);
    }
    return cmToInStr(cm);
  }

  /** Unit suffix for column headers */
  const lenLabel = computed(() => (unit.value === 'cm' ? '(cm)' : '(inch)'));

  return { rangeCm, singleCm, lenLabel };
}
