import { average, formatCurrency } from "../helper/formatHelper.js";
import {
  getAllTotalDays,
  getAllWeekends,
  formatRoundedNumber,
} from "../helper/utils.js";

async function getQcLead() {
  try {
    const response = await fetch(`http://localhost:40800/qclead`, {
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

    const qcLead = responseData.data;
    const detailContainer = document.querySelector(".detail-container");

    detailContainer.insertAdjacentHTML(
      "beforeend",
      qcLead
        .map(
          (leader, index) => `
        <div class="content qc-${index + 1}">
            <div class="detail-edit-header qc-${index + 1}">
                <span>${leader}</span>
            </div>
            <div class="detail-edit-content qc-${index + 1}">
                <div class="container-field target-revenue">
                    <span id="target-revenue-branch">Target Revenue</span>
                    <input type="text" placeholder="Target Revenue" class="edit-detail-target" id="qc-${
                      index + 1
                    }">

                    <button class="count-button qc-${
                      index + 1
                    }" type="button" data-index="${
            index + 1
          }" disabled>Count</button>
                </div>
                <div class="container-field daily-plan-revenue hidden" id="daily-plan-qc-${
                  index + 1
                }">
                    <div class="radio-cards">
                        <input type="radio" name="targetting-${
                          index + 1
                        }" id="monthly-${index + 1}" checked>
                        <label for="monthly-${
                          index + 1
                        }" class="monthly-radio-card qc-${index + 1}">
                            <div class="title">monthly targetting</div>
                            <div class="value">Rpxx.xxx.xxx <small>/day</small></div>
                        </label>

                        <input type="radio" name="targetting-${
                          index + 1
                        }" id="daily-${index + 1}">
                        <label for="daily-${
                          index + 1
                        }" class="daily-radio-card qc-${index + 1}">
                            <div class="title">daily targetting</div>
                            <div class="value">Rpxx.xxx.xxx <small>/day</small></div>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    `
        )
        .join("")
    );
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function setDailyTargets(targetRevenue, year, index) {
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
    const DTdailyOrTarget = Array(12).fill(
      formatRoundedNumber(targetRevenue / dailyWorkingDays)
    );

    // oriented === "monthly"
    const monthlyTarget = targetRevenue / 12;
    let DTmonthlyOrTarget = [];
    let MTdailyOrTarget = [];
    const MTmonthlyOrTarget = Array(12).fill(monthlyTarget);
    for (let m = 1; m <= 12; m++) {
      const weekends = getAllWeekends(year, m);
      const holidaysMonth = holidaysYear
        .filter((h) => new Date(h.date.iso).getMonth() + 1 === m)
        .map((h) => h.date.iso);
      const totalDays = getAllTotalDays(year, m);
      const nonWorking = new Set([...weekends, ...holidaysMonth]);
      const workingDays = totalDays - nonWorking.size;
      DTmonthlyOrTarget.push(formatRoundedNumber(monthlyTarget / workingDays));
      MTdailyOrTarget.push(DTdailyOrTarget[m - 1] * workingDays);
    }

    const containerPlan = document.querySelector(`#daily-plan-qc-${index}`);
    containerPlan.classList.remove("hidden");

    document.querySelector(`input#monthly-${index}`).dataset.dailytarget =
      JSON.stringify(DTmonthlyOrTarget);
    document.querySelector(`input#monthly-${index}`).dataset.monthlytarget =
      JSON.stringify(MTmonthlyOrTarget);
    document.querySelector(`input#daily-${index}`).dataset.dailytarget =
      JSON.stringify(DTdailyOrTarget);
    document.querySelector(`input#daily-${index}`).dataset.monthlytarget =
      JSON.stringify(MTdailyOrTarget);

    const avgMonthlyTarget = average(DTmonthlyOrTarget);
    const avgDailyTarget = average(DTdailyOrTarget);

    const monthlyText = document.querySelector(
      `label.monthly-radio-card.qc-${index} .value`
    );
    const dailyText = document.querySelector(
      `label.daily-radio-card.qc-${index} .value`
    );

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

async function addTargetting(data) {
  try {
    const response = await fetch(`http://localhost:40800/target`, {
      method: "POST",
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

async function getSupervisorName() {
  try {
    const response = await fetch("http://localhost:40800/supervisor", {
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

    const supervisorName =
      responseData.supervisor || responseData.data?.supervisor;
    return supervisorName;
  } catch (error) {
    console.error("Error to fetch supervisor data: ", error);
    return null;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
    return;
  }

  await getQcLead();
  const supervisor = await getSupervisorName();

  const detailContainer = document.querySelector(".detail-container");
  detailContainer.insertAdjacentHTML(
    "beforeend",
    `
    <div class="button-container edit-button-container">
        <button id="cancel-button" type="button">Cancel</button>
        <button id="finish-button" type="button">Add</button>
    </div>
    `
  );

  const qcTotals = {};

  const revenueInput = document.querySelectorAll(`input.edit-detail-target`);
  revenueInput.forEach((input) => {
    input.addEventListener("input", () => {
      const index = input.id;
      const countButton = document.querySelector(`.count-button.${index}`);
      if (countButton) {
        countButton.removeAttribute("disabled");
      }
    });
  });

  const countButton = document.querySelectorAll(".count-button");
  countButton.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const index = btn.getAttribute("data-index");

      const revenueInput = document.querySelector(
        `input.edit-detail-target#qc-${index}`
      ).value;
      const yearInput = document.querySelector(".add-year-target").value;

      const revenueTarget = parseFloat(revenueInput);
      const yearTarget = parseInt(yearInput);

      if (isNaN(revenueTarget) || isNaN(yearTarget)) {
        alert("Isi nominal target revenue dan tahun terlebih dahulu!");
        return;
      }

      await setDailyTargets(revenueTarget, yearTarget, index);

      const totalTarget = document.querySelector(
        ".top-header-detail span small"
      );
      const currentRevenue = parseFloat(totalTarget.dataset.value) || 0;
      const oldValue = qcTotals[index] || 0;
      const newTotalTarget = currentRevenue - oldValue + revenueTarget;

      qcTotals[index] = revenueTarget;
      totalTarget.dataset.value = newTotalTarget;
      totalTarget.textContent = formatCurrency(newTotalTarget);
    });
  });

  document
    .querySelector(".button-container #cancel-button")
    .addEventListener("click", () => {
      setTimeout(() => {
        window.location.href = "../section/targetting.html";
      }, 200);
    });

  document
    .querySelector(".button-container #finish-button")
    .addEventListener("click", async () => {
      let data = [];
      const year = document.querySelector("input.add-year-target").value;
      const targetContent = document.querySelectorAll(".content");
      targetContent.forEach((section, idx) => {
        const targetRevenue = section.querySelector(
          "input.edit-detail-target"
        ).value;
        const qcName = section
          .querySelector(".detail-edit-header span")
          .textContent.trim();
        const selectedRadio = section.querySelector(
          `input[type="radio"][name="targetting-${idx + 1}"]:checked`
        );

        if (!selectedRadio) return;

        const targetOriented = selectedRadio.id.startsWith("monthly")
          ? "monthly"
          : "daily";

        const dailyTargetValue = selectedRadio.dataset.dailytarget
          ? JSON.parse(selectedRadio.dataset.dailytarget)
          : [];

        const monthlyTargetValue = selectedRadio.dataset.monthlytarget
          ? JSON.parse(selectedRadio.dataset.monthlytarget)
          : [];

        data.push({
          deadline: year,
          target_revenue: targetRevenue,
          supervisor_name: supervisor,
          qc_name: qcName,
          target_oriented: targetOriented,
          daily_target: dailyTargetValue,
          monthly_target: monthlyTargetValue,
        });
      });

      await addTargetting(data);
    });
});
