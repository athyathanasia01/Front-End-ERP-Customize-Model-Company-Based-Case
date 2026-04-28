import { average, formatCurrency } from "../helper/formatHelper.js";
import {
  getAllTotalDays,
  getAllWeekends,
  formatRoundedNumber,
} from "../helper/utils.js";

async function getUsername(userId) {
  try {
    const response = await fetch(
      `http://localhost:40800/user?user_id=${encodeURIComponent(userId)}`,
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

    return responseData.username;
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function setDailyTargets(targetRevenue, year) {
  try {
    const response = await fetch(
      `https://calendarific.com/api/v2/holidays?api_key=ToGCg9p7nWZvMbOAQPpk2iEdkXXWSFGm&country=ID&year=${year}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(responseData.message);
    }

    const holidaysYear = responseData.response.holidays;
    const weekendsYear = getAllWeekends(year);
    const holidaySetYear = new Set(holidaysYear.map((h) => h.date.iso));
    const totalDaysYear = getAllTotalDays(year);
    const nonWorkingYear = new Set([...weekendsYear, ...holidaySetYear]);

    // oriented === "daily"
    const dailyWorkingDays = totalDaysYear - nonWorkingYear.size;
    const dailyOrTarget = Array(12).fill(
      formatRoundedNumber(targetRevenue / dailyWorkingDays)
    );

    // oriented === "monthly"
    const monthlyTarget = targetRevenue / 12;
    let monthlyOrTarget = [];
    for (let m = 1; m <= 12; m++) {
      const weekends = getAllWeekends(year, m);
      const holidaysMonth = holidaysYear
        .filter((h) => new Date(h.date.iso).getMonth() + 1 === m)
        .map((h) => h.date.iso);
      const totalDays = getAllTotalDays(year, m);
      const nonWorking = new Set([...weekends, ...holidaysMonth]);
      const workingDays = totalDays - nonWorking.size;
      monthlyOrTarget.push(formatRoundedNumber(monthlyTarget / workingDays));
    }

    const containerPlan = document.querySelector(`#daily-plan-qc`);
    containerPlan.classList.remove("hidden");

    document.querySelector(`input#monthly`).value =
      JSON.stringify(monthlyOrTarget);
    document.querySelector(`input#daily`).value = JSON.stringify(dailyOrTarget);

    const avgMonthlyTarget = average(monthlyOrTarget);
    const avgDailyTarget = average(dailyOrTarget);

    const monthlyText = document.querySelector(
      `label.monthly-radio-card .value`
    );
    const dailyText = document.querySelector(`label.daily-radio-card .value`);

    monthlyText.innerHTML = `~ ${formatCurrency(
      avgMonthlyTarget
    )} <small>/day</small>`;
    dailyText.innerHTML = `~ ${formatCurrency(
      avgDailyTarget
    )} <small>/day</small>`;
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function renderDetail(targetid) {
  try {
    const response = await fetch(`http://localhost:40800/target/${targetid}`, {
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

    const data = responseData.data;
    const qcName = await getUsername(data.qc_id);

    // RENDER PAGE
    const detailEditContainer = document.querySelector(
      ".detail-edit-container"
    );
    detailEditContainer.innerHTML = `
            <div class="edit-content" id="${qcName}">
                <span class="title">Leader Name</span>
                <span>: ${qcName}</span>
            </div>
            <div class="edit-content" id="year-deadline">
                <span class="title">Deadline</span>
                <span>: ${data.deadline}</span>
            </div>
            <div class="edit-content" id="target-revenue">
                <span class="title">Target Revenue</span>
                <input type="text" placeholder="Target Revenue" class="edit-detail-target" id="${data.target_id}" value="${data.target_revenue}">

                <button class="count-button" type="button">Count</button>
            </div>

            <div class="container-field daily-plan-revenue hidden" id="daily-plan-qc">
                <div class="radio-cards">
                    <input type="radio" name="targetting" id="monthly" checked>
                    <label for="monthly" class="monthly-radio-card ${data.qc_id}">
                        <div class="title">monthly targetting</div>
                        <div class="value">Rpxx.xxx.xxx <small>/day</small></div>
                    </label>

                    <input type="radio" name="targetting" id="daily">
                    <label for="daily" class="daily-radio-card ${data.qc_id}">
                        <div class="title">daily targetting</div>
                        <div class="value">Rpxx.xxx.xxx <small>/day</small></div>
                    </label>
                </div>
            </div>

            <div class="button-container edit-button-container">
                <button id="cancel-button" type="button">Cancel</button>
                <button id="finish-button" type="button">Edit 🏴</button>
            </div>
        `;

    const countButton = document.querySelector(".count-button");
    countButton.addEventListener("click", async () => {
      const revenueInput = document.querySelector(
        `input.edit-detail-target`
      ).value;
      const yearInput = data.deadline;

      const revenueTarget = parseFloat(revenueInput);
      const yearTarget = parseInt(yearInput);

      if (isNaN(revenueTarget) || isNaN(yearTarget)) {
        alert("Isi nominal target revenue dan tahun terlebih dahulu!");
        return;
      }

      await setDailyTargets(revenueTarget, yearTarget);
    });

    document
      .querySelector(".button-container #finish-button")
      .addEventListener("click", async () => {
        const revenueInput = document.querySelector(
          `input.edit-detail-target`
        ).value;
        const revenueTarget = parseFloat(revenueInput);
        const target_id = data.target_id;
        const selectedRadio = document.querySelector(
          `input[type="radio"][name="targetting"]:checked`
        );

        if (!selectedRadio) return;

        const targetOriented = selectedRadio.id.startsWith("monthly")
          ? "monthly"
          : "daily";

        const dailyTargetValue = selectedRadio.value
          ? JSON.parse(selectedRadio.value)
          : [];

        const updateData = {
          target_id,
          target_revenue: revenueTarget,
          target_oriented: targetOriented,
          daily_target: dailyTargetValue,
        };

        await editTarget(updateData);
      });

    document
      .querySelector(".button-container #cancel-button")
      .addEventListener("click", async () => {
        window.location.href = "../section/targetting.html";
      });
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function editTarget(data) {
  try {
    const response = await fetch(`http://localhost:40800/targetData`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        data,
      }),
    });

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(responseData.message);
    }

    const successDiv = document.createElement("div");
    successDiv.style.position = "fixed";
    successDiv.style.bottom = "20px";
    successDiv.style.right = "20px";
    successDiv.style.padding = "10px 20px";
    successDiv.style.background = "green";
    successDiv.style.color = "#fff";
    successDiv.textContent = `Data updated successfully`;
    document.body.appendChild(successDiv);

    setTimeout(() => {
      document.body.removeChild(successDiv);
    }, 3000);
  } catch (error) {
    console.error("Error to fetch data: ", error.message);
  } finally {
    console.log("Redirecting now...");
    window.location.href = "../section/targetting.html";
  }
}

window.addEventListener("DOMContentLoaded", async function () {
  if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const targetid = params.get("targetid");

  await renderDetail(targetid);
});
