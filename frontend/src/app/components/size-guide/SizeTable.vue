<template>
  <div class="size-table-wrap table-responsive">
    <table class="table table-bordered align-middle mb-0">
      <thead>
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            scope="col"
            class="text-nowrap"
          >
            {{ col.label }}
            <abbr
              v-if="col.tooltip"
              :title="col.tooltip"
              class="info-hint ms-1"
              tabindex="0"
            >i</abbr>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, ri) in rows" :key="ri">
          <td v-for="col in columns" :key="col.key" class="text-nowrap">
            {{ row[col.key] }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
defineProps({
  columns: {
    type: Array,
    required: true,
  },
  rows: {
    type: Array,
    required: true,
  },
});
</script>

<style scoped>
.size-table-wrap {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e8e8e8;
}

.table {
  --bs-table-bg: #fff;
  margin-bottom: 0;
}

.table thead th {
  background: #fafafa;
  font-weight: 600;
  font-size: 0.85rem;
  color: #3f3f46;
  border-color: #e8e8e8;
  padding: 0.75rem 1rem;
}

.table tbody td {
  padding: 0.65rem 1rem;
  font-size: 0.9rem;
  color: #27272a;
  border-color: #eee;
}

.info-hint {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: #e4e4e7;
  color: #52525b;
  font-size: 0.65rem;
  font-style: normal;
  cursor: help;
  text-decoration: none;
  vertical-align: middle;
}
</style>
