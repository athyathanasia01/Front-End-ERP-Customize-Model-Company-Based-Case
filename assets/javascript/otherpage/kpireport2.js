import { formatRevenueWithoutCurrency } from "../helper/formatHelper.js";

async function fetchTotalTeamData(leader_name) {
  try {
    const response = await fetch(
      `http://localhost:40800/datateamtotal?username=${encodeURIComponent(
        leader_name
      )}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message);
    }

    const dataTotal = responseData.data;
    renderCircleChart(dataTotal);
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function fetchMemberName(leader_name) {
  try {
    const response = await fetch(
      `http://localhost:40800/memberlead?username=${encodeURIComponent(
        leader_name
      )}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message);
    }

    const allMembers = responseData.members;
    const firstMember = allMembers[0];
    const dropdownEngList = document.querySelector(
      ".engineer-name-dropdown .dropdown ul.dropdown-menu"
    );
    dropdownEngList.insertAdjacentHTML(
      "beforeend",
      allMembers
        .map(
          (member) => `
      <li><a class="dropdown-item" href="#" data-value="${member}">${member}</a></li>  
    `
        )
        .join("")
    );
    const dropdownEngHeaderNavReport = document.querySelector(
      ".engineer-name-dropdown .dropdown a.btn"
    );
    dropdownEngHeaderNavReport.textContent = firstMember;

    return firstMember;
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function fetchKpiReportData() {
  try {
    const response = await fetch(`http://localhost:40800/kpi`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message);
    }

    return {
      year: responseData.year,
      kpi_report: responseData.kpi_report,
    };
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

function renderCircleChart(data) {
  if (!data) return;
  const ctx = document.getElementById("unitDonutChart").getContext("2d");
  new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: data.map((part) => {
        return (
          part.part_name.charAt(0).toUpperCase() +
          part.part_name.slice(1) +
          " Part"
        );
      }),
      datasets: [
        {
          data: data.map((part) => part.total_item),
          backgroundColor: data.map((part) => part.legend_color),
          hoverOffset: 9,
        },
      ],
    },
    layout: {
      padding: 30,
    },
    options: {
      responsive: false,
      cutout: "60%",
      maintainAspectRatio: false,
      width: 180,
      height: 180,
      plugins: {
        legend: {
          display: false,
        },
        title: {
          display: false,
        },
        tooltip: {
          enabled: true,
          callbacks: {
            label: function (context) {
              const label = context.label || "";
              const value = context.formattedValue || "";
              return `${label}: ${value} items`;
            },
          },
        },
      },
    },
  });
}

function renderDataTop(leader_name, data) {
  if (!data) return;
  const data_to_show = data.kpi_report.at(-1);
  const dataFiltered = data_to_show.data.find(
    (data) => data.qc_leader.toLowerCase() === leader_name.toLowerCase()
  );
  const mttr_container = document.querySelector(
    ".report-team-mttr span.data-report"
  );
  const mtbf_container = document.querySelector(
    ".report-team-mtbf span.data-report"
  );
  const diff_container = document.querySelector(
    ".report-team-diff span.data-report"
  );
  const revenue_container = document.querySelector(
    ".report-team-revenue span.data-report"
  );
  const kpi_team_container = document.querySelector(
    ".report-team-kpi .report-team-kpi-top span.data-report"
  );
  const top_kpi_name_team_container = document.querySelector(
    ".report-team-kpi .report-team-kpi-bottom .container-content-performance span.top-performance-name"
  );
  const top_kpi_indicator_team_container = document.querySelector(
    ".report-team-kpi .report-team-kpi-bottom .container-content-performance span.top-performance-indicator"
  );

  const mttr = dataFiltered.mttr_team
    ? Math.ceil(dataFiltered.mttr_team * 100) / 100
    : 0;
  const mtbf = Math.ceil(dataFiltered.mtbf_team * 100) / 100;
  const diff = dataFiltered.avg_diff_team;
  const tarRev = Math.ceil(dataFiltered.pct_rev * 100) / 100;
  const kpiTeam =
    (dataFiltered.kpi_mttr || 0) +
    (dataFiltered.kpi_mtbf || 0) +
    (dataFiltered.kpi_rev || 0) +
    (dataFiltered.kpi_repaired || 0) +
    (dataFiltered.kpi_diff || 0);
  let dataMember = {};
  dataFiltered.team_member.forEach((data) => {
    const member = data.engineer;
    const kpi_team_member =
      (data.kpi_mttr_team || 0) +
      (data.kpi_mtbf_team || 0) +
      (data.kpi_rev_team || 0) +
      (data.kpi_repaired_team || 0) +
      (data.kpi_diff_team || 0);
    dataMember[member] = kpi_team_member;
  });
  let topEngineer = null;
  let topKpi = -Infinity;
  for (const [engineer, kpi] of Object.entries(dataMember)) {
    if (kpi > topKpi) {
      topKpi = kpi;
      topEngineer = engineer;
    }
  }

  mttr_container.textContent = mttr;
  mtbf_container.textContent = mtbf;
  diff_container.textContent = diff;
  revenue_container.innerHTML = `${tarRev}<small>%</small>`;
  kpi_team_container.innerHTML = `${
    Math.ceil(kpiTeam * 100) / 100
  }<small>%</small>`;
  top_kpi_name_team_container.textContent = topEngineer;
  top_kpi_indicator_team_container.innerHTML = `${topKpi}<small>%</small>`;
}

function renderDataBottom(leader_name, engineer_name, data) {
  if (!data) return;
  const dataFiltered = [];
  data.kpi_report.forEach((allMonth) => {
    const leaderData = allMonth.data.find(
      (data) => data.qc_leader.toLowerCase() === leader_name.toLowerCase()
    );
    const memberData = leaderData.team_member.find(
      (data) => data.engineer.toLowerCase() === engineer_name.toLowerCase()
    );
    const dataToPush = {
      mttr: memberData.mttr || 0,
      mtbf: memberData.mtbf,
      revenue: memberData.revenue,
      total_repaired: memberData.repaired,
      difficulty: memberData.avg_diff,
      kpi_team:
        (memberData.kpi_mttr_team || 0) +
        (memberData.kpi_mtbf_team || 0) +
        (memberData.kpi_rev_team || 0) +
        (memberData.kpi_repaired_team || 0) +
        (memberData.kpi_diff_team || 0),
      kpi_rc:
        (memberData.kpi_mttr_rc || 0) +
        (memberData.kpi_mtbf_rc || 0) +
        (memberData.kpi_rev_rc || 0) +
        (memberData.kpi_repaired_rc || 0) +
        (memberData.kpi_diff_rc || 0),
    };
    dataFiltered.push({
      month: allMonth.month,
      data: dataToPush,
      target: leaderData.target_team,
    });
  });

  const data_left_show = dataFiltered.at(-1).data;
  const data_right_show = [];
  const monthList = [];
  const mttrList = [];
  const mtbfList = [];
  const revenueList = [];
  const diffList = [];
  const repairedList = [];
  const targetTeamList = [];
  dataFiltered.forEach((filtered) => {
    monthList.push(filtered.month);
    mttrList.push(filtered.data.mttr);
    mtbfList.push(filtered.data.mtbf);
    revenueList.push(filtered.data.revenue);
    diffList.push(filtered.data.difficulty);
    repairedList.push(filtered.data.total_repaired);
    targetTeamList.push(filtered.target);
  });

  // ADD FIRST DATA (MTTR AND MTBF)
  data_right_show.push({
    label: "MTTR vs MTBF",
    month: monthList,
    data: [
      {
        type: "bar",
        label: "MTTR",
        data: mttrList,
        color: "#779710",
      },
      {
        type: "bar",
        label: "MTBF",
        data: mtbfList,
        color: "#A93234",
      },
    ],
  });

  // ADD SECOND DATA (REVENUE AND TARGET REVENUE)
  data_right_show.push({
    label: "Revenue vs Team Target",
    month: monthList,
    data: [
      {
        type: "bar",
        label: "Revenue",
        data: revenueList,
        color: "#A93234",
      },
      {
        type: "line",
        label: "Team Target",
        data: targetTeamList,
        color: "#000000",
      },
    ],
  });

  // AND THIRD DATA (TOTAL REPAIRED AND DIFFICULTY)
  data_right_show.push({
    label: "Total Repaired vs Difficulty",
    month: monthList,
    data: [
      {
        type: "bar",
        label: "Total Repaired",
        data: repairedList,
        color: "#e2c418",
      },
      {
        type: "line",
        label: "Difficulty",
        data: diffList,
        color: "#3238A9",
      },
    ],
  });

  // COMPONENT
  const mttr_container = document.querySelector(
    ".report-member-mttr span.data-report"
  );
  const mtbf_container = document.querySelector(
    ".report-member-mtbf span.data-report"
  );
  const revenue_container = document.querySelector(
    ".report-member-revenue span.data-report"
  );
  const kpi_rc_container = document.querySelector(
    ".report-member-kpirc span.data-report"
  );
  const kpi_team_container = document.querySelector(
    ".report-member-kpiteam span.data-report"
  );

  mttr_container.textContent = Math.ceil(data_left_show.mttr * 100) / 100;
  mtbf_container.textContent = Math.ceil(data_left_show.mtbf * 100) / 100;
  revenue_container.textContent = formatRevenueWithoutCurrency(
    data_left_show.revenue
  );
  kpi_rc_container.innerHTML = `${
    Math.ceil(data_left_show.kpi_rc * 100) / 100
  }<small>%</small>`;
  kpi_team_container.innerHTML = `${
    Math.ceil(data_left_show.kpi_team * 100) / 100
  }<small>%</small>`;

  renderGraphChart(0, data_right_show);

  // HANDLE NEXT BUTTON IN CHART
  let currentChart = 0;
  const buttonNextChart = document.getElementById("nextButtonChart");
  buttonNextChart.addEventListener("click", () => {
    currentChart = (currentChart + 1) % data_right_show.length;

    const titleChart = document.querySelector(
      ".report-member-right .title-graph"
    );
    titleChart.textContent = data_right_show[currentChart].label;

    renderGraphChart(currentChart, data_right_show);
  });

  document
    .querySelector(".chart-wrapper")
    .addEventListener("mouseenter", () => {
      buttonNextChart.classList.remove("hidden");
    });

  document
    .querySelector(".chart-wrapper")
    .addEventListener("mouseleave", () => {
      buttonNextChart.classList.add("hidden");
    });
}

let chartInstance = null;

function renderGraphChart(currentChart = 0, data) {
  const ctx = document.getElementById("mainChart").getContext("2d");
  const chartData = data[currentChart];

  if (chartInstance) chartInstance.destroy();

  const datasets = chartData.data.map((item) => {
    if (item.type === "bar") {
      return {
        type: "bar",
        label: item.label,
        data: item.data,
        backgroundColor: item.color,
        borderRadius: { topLeft: 8, topRight: 8 },
        borderSkipped: "bottom",
        barPercentage: 0.5,
        categoryPercentage: 0.8,
        order: 1,
        yAxisID: "y",
        z: 0,
      };
    } else if (item.type === "line") {
      return {
        type: "line",
        label: item.label,
        data: item.data,
        borderColor: item.color,
        borderDash: [5, 5],
        backgroundColor: item.color,
        borderWidth: 3,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: false,
        order: 2,
        yAxisID: "y",
        shadowColor: "rgba(199, 193, 193, 0.73)",
        shadowBlur: 4,
        z: 999,
      };
    }
  });

  chartInstance = new Chart(ctx, {
    data: {
      labels: chartData.month,
      datasets: datasets,
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      layout: {
        padding: 10,
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { display: false },
          position: "left",
          display: false,
        },
        x: {
          barPercentage: 0.5,
          categoryPercentage: 0.8,
          grid: { color: "#e4e4e400" },
          ticks: {
            color: "#000000",
            font: {
              size: 14,
              weight: "bold",
              family: "Poppins",
            },
          },
        },
      },
      plugins: {
        tooltip: {
          enabled: true,
          mode: "index",
          intersect: false,
          titleFont: { size: 15, family: "Poppins" },
          bodyFont: { size: 14 },
        },
        legend: {
          display: true,
          position: "top",
          align: "start",
          labels: {
            font: {
              size: 14,
              family: "Poppins",
              weight: "bold",
            },
            color: "#000000",
            boxWidth: 70,
            boxHeight: 15,
            padding: 15,
          },
        },
      },
    },
  });

  chartInstance.options.animation = { duration: 2000 };
  chartInstance.update();
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const leader_name = decodeURIComponent(params.get("lead"));
  const engineer_name = await fetchMemberName(leader_name);
  const datasetKpi = await fetchKpiReportData();
  await fetchTotalTeamData(leader_name);

  const headLeadNameTitle = document.querySelector(
    ".header-page span.leader-name"
  );
  headLeadNameTitle.textContent = leader_name;
  const titleChart = document.querySelector(
    ".report-member-right .title-graph"
  );
  titleChart.textContent = "MTTR vs MTBF";

  renderDataTop(leader_name, datasetKpi);
  renderDataBottom(leader_name, engineer_name, datasetKpi);
  const btn = document.querySelectorAll(".dropdown a.btn");

  btn.forEach((btn) => {
    btn.addEventListener("shown.bs.dropdown", function () {
      btn.classList.add("active");
    });

    btn.addEventListener("hidden.bs.dropdown", function () {
      btn.classList.remove("active");
    });
  });

  const dropdownEngHeaderNavReport = document.querySelector(
    ".engineer-name-dropdown .dropdown a.btn"
  );
  const dropdownEngItems = document.querySelectorAll(
    ".engineer-name-dropdown .dropdown ul.dropdown-menu li a.dropdown-item"
  );
  dropdownEngItems.forEach((engineer) => {
    engineer.addEventListener("click", () => {
      renderDataBottom(leader_name, engineer.dataset.value, datasetKpi);
      dropdownEngHeaderNavReport.textContent = engineer.dataset.value;
    });
  });
});
