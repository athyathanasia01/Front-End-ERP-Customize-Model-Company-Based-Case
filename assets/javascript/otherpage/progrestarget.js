import { formatCurrency } from "../helper/formatHelper.js";

function renderGraph(data) {
  if (!data) return;
  const months = data.map((item) => item.month);
  const targetData = data.map((item) => item.total_expected_target);
  const realisasiData = data.map((item) => item.total_realization);

  const maxValue = Math.max(...targetData, ...realisasiData) + 20;

  const yScaleOptions = {
    beginAtZero: false,
    min: 0,
    max: maxValue,
    ticks: { color: "#333" },
    grid: { color: "#e4e4e400" },
  };

  // Chart utama (bisa discroll)
  const mainCtx = document.getElementById("mainChart").getContext("2d");
  new Chart(mainCtx, {
    type: "line",
    data: {
      labels: months,
      datasets: [
        {
          label: "Target",
          data: targetData,
          borderColor: "#C9211E",
          borderDash: [5, 5],
          backgroundColor: "#C9211E",
          fill: false,
          tension: 0.3,
        },
        {
          label: "Realization",
          data: realisasiData,
          borderColor: "#000000ff",
          backgroundColor: "#000000ff",
          borderWidth: 3,
          fill: false,
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "nearest", // bisa juga 'index'
        intersect: false, // biar lebih gampang hover
      },
      layout: {
        padding: {
          bottom: 10,
        },
      },
      scales: {
        y: {
          ...yScaleOptions,
          ticks: { display: false },
          grid: { display: false },
        }, // Y disembunyikan (karena sudah di kiri)
        x: {
          ticks: {
            color: "#333",
            font: {
              size: 14,
              weight: "bold",
            },
          },
          grid: { color: "#e4e4e400" },
        },
      },
      plugins: {
        tooltip: {
          enabled: true, // pastikan tooltip ON
          mode: "index",
          intersect: false,
          titleFont: { size: 15 },
          bodyFont: { size: 14 },
          callbacks: {
            label: function (context) {
              const value = Number(
                context.raw || context.parsed || context.formattedValue
              );
              return `   ${context.dataset.label}: ${formatCurrency(value)}`;
            },
          },
        },
        legend: {
          display: true,
          position: "top",
          align: "start", // <── posisikan legend di kiri atas
          labels: {
            font: { size: 14 },
            boxWidth: 70, // ukuran kotak warna legend
            boxHeight: 15,
            padding: 15,
          },
        },
      },
    },
  });
}

async function getReportData(id_rc) {
  try {
    const response = await fetch(
      `http://localhost:40800/reportall?id_rc=${id_rc}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(response.message);
    }

    const responseData = await response.json();
    const data = responseData.data;

    renderGraph(data);
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(";").shift();
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
    return;
  }

  const id_rc = getCookie("rc_chart");
  await getReportData(id_rc);
});
