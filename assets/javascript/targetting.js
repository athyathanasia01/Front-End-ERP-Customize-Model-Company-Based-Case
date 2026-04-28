import { formatCurrency } from "./helper/formatHelper.js";
import { average } from "./helper/formatHelper.js";

function checkedSupervisorAccepted(data) {
  const result = data.qc_plan_targets.reduce(
    (acc, item) => {
      if (item.supervisor_check === null) acc.waiting++;
      if (item.supervisor_check === "accepted") acc.accepted++;
      if (item.supervisor_check === "rejected") acc.rejected++;
      return acc;
    },
    { waiting: 0, accepted: 0, rejected: 0 }
  );

  return result;
}

function checkedQcLeaderAccepted(data) {
  const result = data.qc_plan_targets.reduce(
    (acc, item) => {
      if (item.qc_check === null) acc.waiting++;
      if (item.qc_check === "accepted") acc.accepted++;
      if (item.qc_check === "rejected") acc.rejected++;
      return acc;
    },
    { waiting: 0, accepted: 0, rejected: 0 }
  );

  return result;
}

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

function loadPlannerScreen(target) {
  const main = document.querySelector("main");
  main.insertAdjacentHTML(
    "beforeend",
    `
      <div class="content-targetting-planner">
        ${target
          .map(
            (data) => `
              <div class="content-target-plan closed" id="content-planner-${
                data.year
              }">
                <div class="header-container-content-planner">
                  <div class="header-container-left" style="background-color">
                    <span class="year-title-target">${data.year}</span>
                    <span class="revenue-total-target">${formatCurrency(
                      data.total_target_revenue
                    )}</span>
                  </div>
                  <div class="header-container-right" style="background-color: ${
                    checkedSupervisorAccepted(data).rejected > 0 ||
                    checkedQcLeaderAccepted(data).rejected > 0
                      ? "#ce2c2c !important"
                      : checkedSupervisorAccepted(data).accepted ==
                          data.qc_plan_targets.length &&
                        checkedQcLeaderAccepted(data).accepted ==
                          data.qc_plan_targets.length
                      ? "#3238A9 !important"
                      : "#e0b62cff !important"
                  }"></div>
                </div>
                <table class="table-content-targetting-planner target-${
                  data.year
                }">
                  <thead>
                    <tr>
                      <th>Target Revenue</th>
                      <th>QC Leader</th>
                      <th>Stakeholder Agreement</th>
                      <th>Target Oriented</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${data.qc_plan_targets
                      .map(
                        (allQcPlan) => `
                        <tr>
                          <td>${formatCurrency(allQcPlan.target_revenue)}</td>
                          <td>${allQcPlan.qc_name}</td>
                          <td>
                            <span class="supervisor-agreement">${
                              allQcPlan.supervisor_check === null
                                ? "🟠"
                                : allQcPlan.supervisor_check === "accepted"
                                ? "🟩"
                                : "🔴"
                            }</span>
                            <span class="qclead-agreement">${
                              allQcPlan.supervisor_check === null
                                ? "🟪"
                                : allQcPlan.qc_check === null
                                ? "🟠"
                                : allQcPlan.qc_check === "accepted"
                                ? "🟩"
                                : "🔴"
                            }</span>
                          </td>
                          <td>${allQcPlan.target_oriented}</td>
                          <td>
                            <span class="status-target">${
                              allQcPlan.status
                            }</span>
                          </td>
                          <td>
                            ${
                              allQcPlan.supervisor_check === "accepted" &&
                              allQcPlan.qc_check === "accepted"
                                ? `
                                  <button class="btn btn-detail" data-id="${allQcPlan.target_id}">See Detail</button>
                                `
                                : `
                                  <button class="btn btn-detail" data-id="${allQcPlan.target_id}">See Detail</button>
                                  <button class="btn btn-edit" data-id="${allQcPlan.target_id}">✏️</button>
                                `
                            }
                          </td>
                        </tr>
                      `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>`
          )
          .join("")}
      </div>`
  );

  // HANDLE CONTENT TARGETTING PLANNER
  const contentPlanner = document.querySelectorAll(
    ".header-container-content-planner"
  );
  contentPlanner.forEach((content) => {
    content.addEventListener("click", () => {
      content.closest(".content-target-plan").classList.toggle("closed");
    });
  });
}

function loadSupervisorScreen(target) {
  const main = document.querySelector("main");
  const buttonAddNew = main.querySelector(
    ".header-title-content-targetting button.btn-add-new-target"
  );

  buttonAddNew.classList.add("hidden");
  main.insertAdjacentHTML(
    "beforeend",
    `
      <div class="content-targetting-planner">
        ${target
          .map(
            (data) => `
                <div class="content-target-supervisor closed" id="content-planner-${
                  data.year
                }">
                  <div class="header-container-content-supervisor">
                    <div class="header-container-left" style="background-color: black">
                      <span class="year-title-target">${data.year}</span>
                      <span class="revenue-total-target">${formatCurrency(
                        data.total_target_revenue
                      )}</span>
                    </div>
                    <div class="header-container-right" style="background-color: ${
                      checkedSupervisorAccepted(data).rejected > 0 ||
                      checkedQcLeaderAccepted(data).rejected > 0
                        ? "#ce2c2c !important"
                        : checkedSupervisorAccepted(data).accepted ==
                            data.qc_plan_targets.length &&
                          checkedQcLeaderAccepted(data).accepted ==
                            data.qc_plan_targets.length
                        ? "#3238A9 !important"
                        : "#e0b62cff !important"
                    }"></div>
                  </div>
                  <table class="table-content-targetting-supervisor target-${
                    data.year
                  }">
                      <thead>
                        <tr>
                          <th>Target Revenue</th>
                          <th>QC Leader</th>
                          <th>Stakeholder Agreement</th>
                          <th>Target Oriented</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${data.qc_plan_targets
                          .map(
                            (allQcPlan) => `
                          <tr>
                            <td>${formatCurrency(allQcPlan.target_revenue)}</td>
                            <td>${allQcPlan.qc_name}</td>
                            <td>
                                <span class="supervisor-agreement">${
                                  allQcPlan.supervisor_check === null
                                    ? "🟠"
                                    : allQcPlan.supervisor_check === "accepted"
                                    ? "🟩"
                                    : "🔴"
                                }</span>
                                <span class="qclead-agreement">${
                                  allQcPlan.supervisor_check === null
                                    ? "🟪"
                                    : allQcPlan.qc_check === null
                                    ? "🟠"
                                    : allQcPlan.qc_check === "accepted"
                                    ? "🟩"
                                    : "🔴"
                                }</span>
                            </td>
                            <td>${allQcPlan.target_oriented}</td>
                            <td>
                                <span class="status-target">${
                                  allQcPlan.status
                                }</span>
                            </td>
                            <td>
                              ${
                                allQcPlan.supervisor_check === "accepted" ||
                                allQcPlan.supervisor_check === "rejected"
                                  ? `
                                  <button class="btn btn-detail" data-id="${allQcPlan.target_id}">See Detail</button>
                              `
                                  : `
                                <button class="btn btn-detail" data-id="${allQcPlan.target_id}">See Detail</button>
                                <button class="btn btn-accepted" data-id="${allQcPlan.target_id}">✔️</button>
                                <button class="btn btn-rejected" data-id="${allQcPlan.target_id}">✖️</button>
                              `
                              }
                            </td>
                          </tr>
                        `
                          )
                          .join("")}
                      </tbody>
                  </table>
                </div>`
          )
          .join("")}
          </div>`
  );

  // HANDLE CONTENT TARGETTING SUPERVISOR
  const contentSupervisor = document.querySelectorAll(
    ".header-container-content-supervisor"
  );
  contentSupervisor.forEach((content) => {
    content.addEventListener("click", () => {
      content.closest(".content-target-supervisor").classList.toggle("closed");
    });
  });
}

function loadQCScreen(target) {
  const main = document.querySelector("main");
  const buttonAddNew = main.querySelector(
    ".header-title-content-targetting button.btn-add-new-target"
  );

  buttonAddNew.classList.add("hidden");
  main.insertAdjacentHTML(
    "beforeend",
    `
      <div class="content-targetting-qclead">
            <table class="table-list-annual-qclead">
                <thead>
                  <tr>
                    <th>Deadline</th>
                    <th>Target Revenue</th>
                    <th>Stakeholder Agreement</th>
                    <th>Target Oriented</th>
                    <th>Daily Target Revenue</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${target
                    .map(
                      (data) => `
                    <tr>
                      <td>${data.deadline}</td>
                      <td>${formatCurrency(data.target_revenue)}</td>
                      <td>
                          <span class="supervisor-agreement">${
                            data.supervisor_check === "accepted" ? "🟩" : "🔴"
                          }</span>
                          <span class="qclead-agreement">${
                            data.qc_check === null
                              ? "🟠"
                              : data.qc_check === "accepted"
                              ? "🟩"
                              : "🔴"
                          }</span>
                      </td>
                      <td>${data.target_oriented}</td>
                      <td>${formatCurrency(average(data.daily_target))}</td>
                      <td>
                          <span class="status-target">${data.status}</span>
                      </td>
                      <td>
                        ${
                          data.qc_check === null
                            ? `
                          <button class="btn btn-detail" data-id="${data.target_id}">See Detail</button>
                          <button class="btn btn-accepted" data-id="${data.target_id}">✔️</button>
                          <button class="btn btn-rejected" data-id="${data.target_id}">✖️</button>
                        `
                            : `
                          <button class="btn btn-detail" data-id="${data.target_id}">See Detail</button>
                        `
                        }
                      </td>
                    </tr>
                  `
                    )
                    .join("")}
                </tbody>
            </table>
        </div>
    `
  );
}

async function getTargettingData(role) {
  try {
    const response = await fetch(`http://localhost:40800/target`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(response.message);
    }

    const data = responseData.data;

    if (role === "planner") {
      loadPlannerScreen(data);
    } else if (role === "supervisor") {
      loadSupervisorScreen(data);
    } else if (role === "qc") {
      loadQCScreen(data);
    }
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function changeTargetStatus(data) {
  try {
    const response = await fetch(`http://localhost:40800/targetStat`, {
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
      throw new Error(response.message);
    }
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  } finally {
    window.location.reload();
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  const profile = await getProfile();
  const role = profile?.role || "qc";

  const main = document.querySelector("main");

  main.innerHTML = `
    <div class="header-title-content-targetting">
      <span class="title qc-target-setting-title">QC Target Revenue</span>
      <button class="btn btn-add-new-target">
        <svg width="24" height="24" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M8 2C8.27614 2 8.5 2.22386 8.5 2.5V7.5H13.5C13.7761 7.5 14 7.72386 14 8C14 8.27614 13.7761 8.5 13.5 8.5H8.5V13.5C8.5 13.7761 8.27614 14 8 14C7.72386 14 7.5 13.7761 7.5 13.5V8.5H2.5C2.22386 8.5 2 8.27614 2 8C2 7.72386 2.22386 7.5 2.5 7.5H7.5V2.5C7.5 2.22386 7.72386 2 8 2Z" fill="currentColor"/>
        </svg>
        Add Target
      </button>
    </div>
  `;

  const buttonAddNew = main.querySelector(
    ".header-title-content-targetting button.btn-add-new-target"
  );

  buttonAddNew.addEventListener("click", () => {
    window.location.href = "../otherpage/addtarget.html";
  });

  await getTargettingData(role);

  // HANDLE STATUS TARGET CONTENT QC LEADER
  const statusTargetQC = document.querySelectorAll(
    ".table-list-annual-qclead tbody td span.status-target"
  );
  statusTargetQC.forEach((status) => {
    const statusText = status.textContent;
    let backgroundColor;
    if (statusText === "on going") {
      backgroundColor = "#21979bff";
    } else if (statusText === "under target") {
      backgroundColor = "#c21c1c";
    } else if (statusText === "over target") {
      backgroundColor = "#16b639";
    } else if (statusText === "next year") {
      backgroundColor = "#da871a";
    }

    status.style.backgroundColor = backgroundColor;
  });

  // HANDLE STATUS TARGET CONTENT PLANNER
  const statusTargetPlanner = document.querySelectorAll(
    ".table-content-targetting-planner tbody td span.status-target"
  );
  statusTargetPlanner.forEach((status) => {
    const statusText = status.textContent;
    let backgroundColor;
    if (statusText === "on going") {
      backgroundColor = "#21979bff";
    } else if (statusText === "under target") {
      backgroundColor = "#c21c1c";
    } else if (statusText === "over target") {
      backgroundColor = "#16b639";
    } else if (statusText === "next year") {
      backgroundColor = "#da871a";
    }

    status.style.backgroundColor = backgroundColor;
  });

  // HANDLE STATUS TARGET CONTENT SUPERVISOR
  const statusTargetSupervisor = document.querySelectorAll(
    ".table-content-targetting-supervisor tbody td span.status-target"
  );
  statusTargetSupervisor.forEach((status) => {
    const statusText = status.textContent;
    let backgroundColor;
    if (statusText === "on going") {
      backgroundColor = "#21979bff";
    } else if (statusText === "under target") {
      backgroundColor = "#c21c1c";
    } else if (statusText === "over target") {
      backgroundColor = "#16b639";
    } else if (statusText === "next year") {
      backgroundColor = "#da871a";
    }

    status.style.backgroundColor = backgroundColor;
  });

  // HANDLE ACCEPT AND REJECT BUTTON
  document.querySelectorAll("button.btn-accepted").forEach((acc) => {
    const target_id = acc.dataset.id;
    const data = {
      status: "accepted",
      target_id,
    };

    acc.addEventListener("click", async () => {
      await changeTargetStatus(data);
    });
  });

  document.querySelectorAll("button.btn-rejected").forEach((rej) => {
    const target_id = rej.dataset.id;
    const data = {
      status: "rejected",
      target_id,
    };

    rej.addEventListener("click", async () => {
      await changeTargetStatus(data);
    });
  });

  // HANDLE SEE DETAIL BUTTON
  document.querySelectorAll("button.btn-detail").forEach((detail) => {
    detail.addEventListener("click", () => {
      const target_id = detail.dataset.id;
      window.location.href = `../otherpage/detailtarget.html?targetid=${target_id}`;
    });
  });

  // HANDLE EDIT DETAIL BUTTON
  document.querySelectorAll("button.btn-edit").forEach((edit) => {
    edit.addEventListener("click", () => {
      const target_id = edit.dataset.id;
      window.location.href = `../otherpage/edittarget.html?targetid=${target_id}`;
    });
  });
});

// ZOOM PREVENTION
window.addEventListener("keydown", function (e) {
  if (
    e.ctrlKey &&
    (e.key === "+" || e.key === "-" || e.key === "=" || e.key === "0")
  ) {
    e.preventDefault();
  }
});

window.addEventListener(
  "wheel",
  function (e) {
    if (e.ctrlKey) {
      e.preventDefault();
    }
  },
  { passive: false }
);
