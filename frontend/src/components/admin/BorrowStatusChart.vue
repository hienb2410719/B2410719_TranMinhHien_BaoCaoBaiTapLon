<template>
  <div class="chart-wrapper">
    <Doughnut v-if="chartData" :data="chartData" :options="chartOptions" />
    <p v-else class="text-center text-grey">Đang tải dữ liệu...</p>
  </div>
</template>

<script>
import { Doughnut } from "vue-chartjs";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

export default {
  name: "BorrowStatusChart",
  components: {
    Doughnut,
  },
  props: {
    chartData: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      chartOptions: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: "#1a1512",
            padding: 10,
            cornerRadius: 8,
            titleFont: {
              family: "'Be Vietnam Pro', sans-serif",
              size: 12,
            },
            bodyFont: {
              family: "'Be Vietnam Pro', sans-serif",
              size: 12,
            },
            callbacks: {
              label: function (context) {
                const value = context.parsed;
                const total = context.chart._metasets[context.datasetIndex].total;
                const percentage = total
                  ? ((value / total) * 100).toFixed(1) + "%"
                  : "0%";
                return context.label + ": " + value + " phiếu (" + percentage + ")";
              },
            },
          },
        },
      },
    };
  },
};
</script>

<style scoped>
.chart-wrapper {
  position: relative;
  height: 100%;
  width: 100%;
  min-height: 220px;
}
</style>
