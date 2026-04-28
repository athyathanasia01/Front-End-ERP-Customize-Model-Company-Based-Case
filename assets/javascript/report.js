import { formatCurrency } from "./helper/formatHelper.js";

async function getProfile() {
  try {
    const response = await fetch(`http://localhost:40800/profile`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      throw new Error(response.message);
    }

    const responseData = await response.json();
    return responseData.profile;
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

function renderReportData(data) {
  const cardContentReport = document.querySelector(".content-report");

  cardContentReport.innerHTML = data
    .map((report) => {
      const totalPercent =
        (report.total_achievements / report.total_target_revenue) * 100;
      const dailyPercent =
        (report.daily_achievements / report.daily_target) * 100;

      const totalClass =
        totalPercent < 25
          ? "fill-red"
          : totalPercent <= 50
          ? "fill-yellow"
          : totalPercent <= 75
          ? "fill-blue"
          : "fill-green";

      const dailyClass =
        dailyPercent < 25
          ? "fill-red"
          : dailyPercent <= 50
          ? "fill-yellow"
          : dailyPercent <= 75
          ? "fill-blue"
          : "fill-green";

      return `
        <div class="card">
          <div class="card-header">RC ${report.rc_city}</div>

          <div class="progress-section">
            <p>Progress Achievements</p>
            <div class="progress-bar">
              <div class="progress ${totalClass}" style="width:${Math.min(
        totalPercent,
        100
      )}%;" 
                data-bs-toggle="tooltip"
                data-bs-html="true"
                data-bs-placement="top"
                title="<strong>${formatCurrency(
                  report.total_achievements
                )}</strong><br>${totalPercent.toFixed(2)}%"></div>
            </div>

            <p>Daily Achievement</p>
            <div class="progress-bar">
              <div class="progress ${dailyClass}" style="width:${Math.min(
        dailyPercent,
        100
      )}%;" 
                data-bs-toggle="tooltip"
                data-bs-html="true"
                data-bs-placement="top"
                data-bs-container=".card"
                title="<strong>${formatCurrency(
                  report.daily_achievements
                )}</strong><br>${dailyPercent.toFixed(2)}%"></div>
            </div>
          </div>

          <div class="info-grid">
            <div class="info-box"><p>Total Good Part</p><h3>${
              report.total_data_good
            }</h3></div>
            <div class="info-box"><p>Total Achievements</p><h3>${formatCurrency(
              report.total_achievements
            )}</h3></div>
            <div class="info-box"><p>Total Bad Part</p><h3>${
              report.total_data_bad
            }</h3></div>
            <div class="info-box"><p>Prediction of Achievements</p><h3>${formatCurrency(
              report.total_pred_achievements
            )}</h3></div>
          </div>

          <div class="link-to-chart-progress" data-id="${report.id_rc}">
            <span>See Progress Chart</span>
            <img src="../assets/images/chart_progress.png" alt="Progress Chart" class="progress-chart">
          </div>
        </div>
      `;
    })
    .join("");

  const tooltipTriggerList = document.querySelectorAll(
    '[data-bs-toggle="tooltip"]'
  );
  tooltipTriggerList.forEach((tooltipTriggerEl) => {
    new bootstrap.Tooltip(tooltipTriggerEl);
  });

  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => {
    new bootstrap.Tooltip(el, {
      container: el.closest(".card"),
    });
  });

  document.addEventListener("click", (e) => {
    const link = e.target.closest(".link-to-chart-progress");
    if (!link) return;

    const id = link.dataset.id;
    console.log("Clicked ID:", id);

    if (!id) {
      console.warn("⚠️ data-id kosong atau undefined!");
      return;
    }

    document.cookie = `rc_chart=${id}; path=/;`;
    console.log("After set:", document.cookie);

    // langsung arahkan tanpa delay
    window.location.href = "../otherpage/progrestarget.html";
  });

  // const linkToChart = document.querySelectorAll(".link-to-chart-progress");
  // linkToChart.forEach((link) => {
  //   link.addEventListener("click", () => {
  //     const id = link.dataset.id;
  //     document.cookie = `rc_chart=${id}; path=/;`;
  //     setTimeout(() => {
  //       console.log("After set:", document.cookie);
  //       window.location.href = "../otherpage/progrestarget.html";
  //     }, 10000);
  //   });
  // });
}

async function getReportData() {
  try {
    const response = await fetch(`http://localhost:40800/report`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      throw new Error(response.message);
    }

    const responseData = await response.json();
    const data = responseData.data;

    renderReportData(data);
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  const profile = await getProfile();
  const role = profile?.role || "qc";

  const buttonAddNewCenter = document.querySelector("button.btn-add-center");

  if (role === "CEO") {
    buttonAddNewCenter.classList.remove("hidden");
  }

  buttonAddNewCenter.addEventListener("click", () => {
    window.location.href = "../otherpage/addcenter.html";
  });

  await getReportData();
});
