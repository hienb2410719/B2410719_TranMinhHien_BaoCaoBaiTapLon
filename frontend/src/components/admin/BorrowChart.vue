<template>
  <div class="borrow-chart">
    <Bar
      v-if="chartData"
      :data="chartData"
      :options="chartOptions"
      :plugins="[valueRowPlugin]"
    />
    <p v-else class="chart-empty">Đang tải biểu đồ...</p>
  </div>
</template>

<script>
import { Bar } from "vue-chartjs";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from "chart.js";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
);

const valueRowPlugin = {
  id: "valueRow",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea, data, scales } = chart;
    if (!chartArea) return;

    const totals = [];
    data.datasets.forEach((dataset) => {
      dataset.data.forEach((value, index) => {
        totals[index] = (totals[index] || 0) + (Number(value) || 0);
      });
    });

    ctx.save();
    ctx.fillStyle = "#443b34";
    ctx.font = "700 12px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    totals.forEach((total, index) => {
      const x = scales.x.getPixelForValue(index);
      ctx.fillText(String(total), x, chartArea.top + 10);
    });
    ctx.restore();
  },
};

export default {
  name: "BorrowChart",
  components: {
    Bar,
  },
  props: {
    chartData: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      valueRowPlugin,
      chartOptions: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { top: 30, left: 8, right: 8, bottom: 0 },
        },
        plugins: {
          legend: {
            display: false,
          },
          title: {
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
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            border: { display: true, color: "#e9dfd6" },
            ticks: {
              color: "#786c62",
              padding: 10,
              font: { family: "'Be Vietnam Pro', sans-serif", size: 11 },
            },
          },
          y: {
            stacked: true,
            display: false,
            beginAtZero: true,
            grace: "35%",
          },
        },
      },
    };
  },
};
</script>

<style scoped>
.borrow-chart {
  position: relative;
  height: 100%;
  width: 100%;
}

.chart-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #786c62;
  font-size: 0.82rem;
}
</style>
