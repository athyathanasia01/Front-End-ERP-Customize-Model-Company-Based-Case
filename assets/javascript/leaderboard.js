function formatCurrency(price) {
  return price.toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 2,
  });
}

// HELPER GET ALL QC LEADER
async function getAllQcLeader() {
  try {
    const response = await fetch("http://localhost:40800/qclead", {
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

    return responseData.data;
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// GET TOTAL DATA (ROW 1 COL 1)
async function getDataTotal() {
  try {
    const response = await fetch("http://localhost:40800/datatotal", {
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

    // RENDER CIRCLE CHART
    renderCircleChart(data);

    // RENDER TABLE STATUS PART
    renderTableProgress(data);
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// RENDER CIRCLE CHART (ROW 1 COL 1)
function renderCircleChart(data) {
  if (!data) return;
  const ctx = document.getElementById("statusDonutChart").getContext("2d");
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
      responsive: true,
      cutout: "60%",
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

// RENDER TABLE STATUS PART (ROW 1 COL 1)
function renderTableProgress(data) {
  if (!data) return;
  const tbody = document.getElementById("statusTableBody");
  tbody.innerHTML = "";

  // hitung total semua items
  const totalAll = data.reduce((sum, part) => sum + part.total_item, 0);

  data.forEach((part) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>
        <span style="display:inline-block; width:15px; height:15px; background:${
          part.legend_color
        }; border-radius:3px;"></span>
      </td>
      <td>${
        part.part_name.charAt(0).toUpperCase() + part.part_name.slice(1)
      } Part</td>
      <td>${part.total_item}</td>
      <td>${((part.total_item / totalAll) * 100).toFixed(1)}%</td>
      <td>${formatCurrency(part.total_revenue)}</td>
    `;

    tbody.appendChild(row);
  });
}

// GET TOTAL LEADER PROGRESS REVENUE (ROW 1 COL 2)
async function getLeaderRevenue() {
  try {
    const response = await fetch("http://localhost:40800/curtarget", {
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

    // RENDER PROGRESS LEADER
    renderProgressLeader(data);
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// RENDER TOTAL LEADER PROGRESS REVENUE (ROW 1 COL 2)
function renderProgressLeader(data) {
  if (!data || !data.team_target) return;
  const total_target_revenue = data.total_target;
  const leaderProgressContent = document.querySelector(
    ".leader-progress-content"
  );
  const progressLeaderStacked = document.querySelector(".progress-stacked");

  if (!leaderProgressContent || !progressLeaderStacked) {
    console.error("Elemen container tidak ditemukan di DOM!");
    return;
  }

  leaderProgressContent.innerHTML = data.team_target
    .map((leader, index) => {
      //console.log(leader.total_revenue, leader.target, leader.qc_lead_name);
      return `
          <div class="progress-leader" id="progress-leader-${index + 1}">
            <span>${leader.qc_lead_name}</span>
            <div class="progress" role="progressbar"
              aria-label="Animated striped example"
              aria-valuenow="${(
                (leader.total_revenue / leader.target) *
                100
              ).toFixed(1)}"
              aria-valuemin="0" aria-valuemax="100">
              <div class="progress-bar progress-bar-striped progress-bar-animated custom-color progress${
                index + 1
              }"
                style="width: ${(
                  (leader.total_revenue / leader.target) *
                  100
                ).toFixed(1)}%;"
                data-bs-toggle="tooltip"
                data-bs-html="true"
                data-bs-placement="top"
                title="<strong>${formatCurrency(
                  leader.total_revenue
                )}</strong><br>total data: ${leader.total_data} items">
              </div>
            </div>
          </div>
        `;
    })
    .join("");

  progressLeaderStacked.innerHTML = data.team_target
    .map(
      (leader, index) => `
        <div class="progress-bar custom-color" id="stacked${index + 1}"
          style="width: ${(
            (leader.total_revenue / total_target_revenue) *
            100
          ).toFixed(1)}%"
          data-bs-html="true"
          data-bs-custom-class="multiline"
          data-bs-toggle="tooltip"
          data-bs-placement="top"
          title="<strong>${leader.qc_lead_name}</strong><br>${formatCurrency(
        leader.total_revenue
      )} <em>(${((leader.total_revenue / total_target_revenue) * 100).toFixed(
        1
      )}%)</em>">
        </div>
      `
    )
    .join("");

  // aktifkan tooltip Bootstrap
  const tooltipTriggerList = document.querySelectorAll(
    '[data-bs-toggle="tooltip"]'
  );
  tooltipTriggerList.forEach((tooltipTriggerEl) => {
    new bootstrap.Tooltip(tooltipTriggerEl);
  });

  const progress_comparison = document.querySelector(
    "#content2 .total-progress span.progress"
  );
  const progress_percentage = document.querySelector(
    "#content2 .total-progress h5"
  );

  progress_comparison.textContent = `${formatCurrency(
    data.total_revenue
  )} / ${formatCurrency(data.total_target)}`;
  progress_percentage.textContent = `(${(
    (data.total_revenue / data.total_target) *
    100
  ).toFixed(2)}%)`;
}

// GET REPORT KPI RC (ROW 2 COL 1 & COL 2)
async function getKpiReport() {
  try {
    const response = await fetch("http://localhost:40800/kpi", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const responseData = await response.json();
    const year = responseData.year || null;
    let currentData;
    let memberData = [];

    if (!response.ok) {
      throw new Error(responseData.message);
    }

    if (
      !Array.isArray(responseData.kpi_report) ||
      responseData.kpi_report.length === 0
    ) {
      currentData = {
        month: null,
        avg_mttr: 0,
        avg_mtbf: 0,
        diff: 0,
      };

      const leaders = await getAllQcLeader();
      leaders.forEach((leader) => {
        memberData.push({
          leader: leader,
          mttr: 0,
          mtbf: 0,
        });
      });
    }

    currentData = responseData.kpi_report.at(-1);
    const dataCol1 = {
      year,
      month: currentData.month,
      mttr: currentData.avg_mttr ? currentData.avg_mttr : 0,
      mtbf: currentData.avg_mtbf ? currentData.avg_mtbf : 0,
      diff: currentData.diff ? currentData.diff : 0,
    };

    memberData = currentData.data.map((data) => ({
      leader: data.qc_leader,
      mttr: data.mttr_team ? data.mttr_team : 0,
      mtbf: data.mtbf_team ? data.mtbf_team : 0,
    }));

    // RENDER REPORT KPI RC
    renderReportKpiRC(dataCol1);
    // RENDER REPORT KPI TEAM
    renderReportKpiTeam(memberData);
  } catch (error) {}
}

// RENDER REPORT KPI RC (ROW 2 COL 1)
function renderReportKpiRC(data) {
  if (!data) return;
  const content3 = document.getElementById("content3");
  const dateText = content3.querySelector(
    ".header-annual-kpi-report span.date"
  );
  const mttrText = content3.querySelector(
    ".report-kpi .mttr span.value-mttr-rc"
  );
  const mtbfText = content3.querySelector(
    ".report-kpi .mtbf span.value-mtbf-rc"
  );
  const diffText = content3.querySelector(
    ".report-kpi .diff span.value-diff-rc"
  );

  dateText.textContent = `${data.month} ${data.year}`;
  mttrText.innerHTML = `${
    Math.ceil(data.mttr * 100) / 100
  }<span class="unit"> hours</span>`;
  mtbfText.innerHTML = `${
    Math.ceil(data.mtbf * 100) / 100
  }<span class="unit"> hours</span>`;
  diffText.innerHTML = `${data.diff}<span class="unit"> /engineer</span>`;
}

// RENDER REPORT KPI TEAM (ROW 2 COL 2)
function renderReportKpiTeam(data) {
  if (!data) return;
  const content4 = document.getElementById("content4");
  content4.insertAdjacentHTML(
    "beforeend",
    data
      .map(
        (report) => `
    <div class="report-kpi-leader" data-value="${report.leader}">
      <span class="leader-name-report">${report.leader}</span>
      <div class="report-kpi" data-value="${report.leader}">
        <div class="report-data mttr">
          <span class="title">MTTR</span>
          <span class="value-mttr-leader">${
            Math.ceil(report.mttr * 100) / 100
          }<span class="unit"> hours</span></span>
        </div>
        <span class="divider"></span>
        <div class="report-data mtbf">
          <span class="title">MTBF</span>
          <span class="value-mtbf-leader">${
            Math.ceil(report.mtbf * 100) / 100
          }<span class="unit"> hours</span></span>
        </div>
      </div>
    </div>
  `
      )
      .join("")
  );

  const reportLeaderContainer = content4.querySelectorAll(".report-kpi-leader");
  reportLeaderContainer.forEach((reportLead) => {
    reportLead.addEventListener("click", function () {
      const leadName = reportLead.dataset.value;
      window.location.href = `../otherpage/kpireport2.html?lead=${encodeURIComponent(
        leadName
      )}`;
    });
  });
}

// GET REPORT LEADER AND MEMBER PER DAY (ROW 3 COL 1)
async function getReportLeaderMember(code) {
  const date = sessionStorage.getItem("date") || null;
  const goodPartName = sessionStorage.getItem("goodPartName") || null;
  const badPartName = sessionStorage.getItem("badPartName") || null;

  let url = `http://localhost:40800/reportleadmember?code=${code}`;
  if (date != null) {
    url += `&date=${date}`;
  }

  if (goodPartName != null) {
    url += `&goodPartName=${goodPartName}`;
  }

  if (badPartName != null) {
    url += `&badPartName=${badPartName}`;
  }

  try {
    const response = await fetch(url, {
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

    // RENDER LIST DATA IN CONTENT LEADER REPORT
    renderLeaderReport(data);

    // RENDER LEADER NAME DROPDOWN
    const content5 = document.getElementById("content5");

    const oldLeaderList = content5.querySelectorAll(
      ".leader-name-chooser div.dropdown ul.dropdown-menu li"
    );
    oldLeaderList.forEach((leader) => leader.remove());

    const leaderNameDropdown = content5.querySelector(
      ".leader-name-chooser div.dropdown ul.dropdown-menu"
    );
    leaderNameDropdown.innerHTML = `<li><a class="dropdown-item" href="#" data-value="">All Leader</a></li>`;
    leaderNameDropdown.insertAdjacentHTML(
      "beforeend",
      data
        .map(
          (leader) => `
      <li><a class="dropdown-item" href="#" data-value="${leader.leader_name}">${leader.leader_name}</a></li>
    `
        )
        .join("")
    );

    initLeaderName();
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// RENDER LEADER AND MEMBER REPORT (ROW 3 COL 1)
function renderLeaderReport(data) {
  if (!data) return;
  const reportContent5 = document.querySelector(
    "#content5 .leader-progress-report-content"
  );

  const oldReports = reportContent5.querySelectorAll(".leader-report-content");
  oldReports.forEach((report) => report.remove());

  reportContent5.insertAdjacentHTML(
    "beforeend",
    data
      .map(
        (leaderReport, index) => `
    <div class="leader-report-content" id="leader-report${index + 1}">
      <div class="leader-report-header" onclick="toggleDetails(this)">
        <div class="leader-info">
          <span class="leader-name">${leaderReport.leader_name}</span>
          <span class="leader-total-parts">${
            leaderReport.total_good + leaderReport.total_bad
          } parts</span>
        </div>
        <img
          src="../assets/images/down.png"
          class="arrow-detail"
        />
      </div>
      <div class="leader-report-table hidden">
        <table class="table table-report-content">
          <thead>
            <tr>
              <th>Member</th>
              <th>Part Name</th>
              <th>Qty Repaired</th>
              <th>Unit Price Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${leaderReport.report_member
              .map(
                (member) => `
              <tr>
                <td>${member.member_username}</td>
                <td>${member.unit_name}</td>
                <td>${member.total_data}</td>
                <td>Rp${member.total_revenue.toLocaleString("id-ID", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}</td>
                <td>
                  <div class="wrapper">
                    ${
                      member.status.charAt(0).toUpperCase() +
                      member.status.slice(1)
                    }
                  </div>
                </td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
        </div>
        <div class="leader-report-footer hidden">
          <span><strong>Bad Part Remaining: </strong>${
            leaderReport.total_bad
          }</span>
          <span>
            <img
              src="../assets/images/ic_download_blue.png"
            />
            <a href="#">Download</a>
          </span>
        </div>
      </div>
  `
      )
      .join("")
  );

  // HANDLE WRAPPER IN TABLE BODY
  const tableReport = content5.querySelectorAll(".leader-report-table");
  tableReport.forEach((table) => {
    const wrapper = table.querySelectorAll(
      ".table-report-content tbody tr td .wrapper"
    );
    wrapper.forEach((wrapperContext) => {
      const textWrapper = wrapperContext.textContent.trim();
      wrapperContext.style.color = "#ffffff";
      if (textWrapper === "Bad") {
        wrapperContext.style.backgroundColor = "#d11a1aff";
      } else {
        wrapperContext.style.backgroundColor = "#2c1ad1ff";
      }
    });
  });
}

// GET DAILY LOG (ROW 3 COL 2)
async function getDailyLog() {
  try {
    const response = await fetch("http://localhost:40800/dailylog", {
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

    // RENDER DAILY LOG
    renderDailyLog(data);
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// RENDER DAILY LOG (ROW 3 COL 2)
function renderDailyLog(data) {
  if (!data) return;
  const tableBodyDL = document.getElementById("daily-log-table-body");
  tableBodyDL.innerHTML = data
    .map(
      (log) => `
    <tr>
      <td>${log.pnActual}</td>
      <td>${log.unitName}</td>
      <td>${log.member}</td>
      <td>${formatCurrency(log.unitPrice)}</td>
    </tr>
  `
    )
    .join("");
}

// GET BAD UNIT NAME DISTINCT
async function badPartName() {
  try {
    const response = await fetch("http://localhost:40800/bad/unitname", {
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

    // RENDER BAD PART NAME DROPDOWN
    const content5 = document.getElementById("content5");
    const badPartNameDropdownButton = content5.querySelector(
      ".bad-part-name-chooser .dropdown a.btn"
    );
    const badPartNameDropdown = content5.querySelector(
      ".bad-part-name-chooser div.dropdown ul.dropdown-menu"
    );
    badPartNameDropdown.insertAdjacentHTML(
      "beforeend",
      data
        .map(
          (bad) => `
        <li><a class="dropdown-item" href="#" data-value="${bad}">${bad}</a></li>
      `
        )
        .join("")
    );

    // HANDLE ITEM BAD PART CLICKED
    const badPartNameDropdownItems = content5.querySelectorAll(
      ".bad-part-name-chooser .dropdown ul.dropdown-menu li a.dropdown-item"
    );
    badPartNameDropdownItems.forEach((badPart) => {
      badPart.addEventListener("click", () => {
        const partName = badPart.dataset.value;
        sessionStorage.setItem("badPartName", partName);
        getReportLeaderMember(sessionStorage.getItem("code"));

        const partNameText = badPart.textContent.trim();
        badPartNameDropdownButton.textContent = partNameText;
      });
    });
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// GET GOOD UNIT NAME DISTINCT
async function goodPartName() {
  try {
    const response = await fetch("http://localhost:40800/good/unitname", {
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

    // RENDER GOOD PART NAME DROPDOWN
    const content5 = document.getElementById("content5");
    const goodPartNameDropdownButton = content5.querySelector(
      ".good-part-name-chooser .dropdown a.btn"
    );
    const goodPartNameDropdown = content5.querySelector(
      ".good-part-name-chooser div.dropdown ul.dropdown-menu"
    );
    goodPartNameDropdown.insertAdjacentHTML(
      "beforeend",
      data
        .map(
          (good) => `
        <li><a class="dropdown-item" href="#" data-value="${good}">${good}</a></li>
      `
        )
        .join("")
    );

    // HANDLE ITEM BAD PART CLICKED
    const goodPartNameDropdownItems = content5.querySelectorAll(
      ".good-part-name-chooser .dropdown ul.dropdown-menu li a.dropdown-item"
    );
    goodPartNameDropdownItems.forEach((goodPart) => {
      goodPart.addEventListener("click", () => {
        const partName = goodPart.dataset.value;
        sessionStorage.setItem("goodPartName", partName);
        getReportLeaderMember(sessionStorage.getItem("code"));

        const partNameText = goodPart.textContent.trim();
        goodPartNameDropdownButton.textContent = partNameText;
      });
    });
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// INIT LEADER DROPDOWN
function initLeaderName() {
  const leaderNameDropdownButton = content5.querySelector(
    ".leader-name-chooser .dropdown a.btn"
  );
  const leaderNameDropdownItems = content5.querySelectorAll(
    ".leader-name-chooser .dropdown ul li .dropdown-item"
  );

  leaderNameDropdownItems.forEach((leader) => {
    leader.addEventListener("click", () => {
      const leadName = leader.dataset.value; //data-value
      const leaderName = leader.textContent.trim();
      const leadReportContent = content5.querySelectorAll(
        ".leader-report-content"
      );

      leadReportContent.forEach((content) => {
        const leaderNameText = content
          .querySelector(".leader-name")
          .textContent.trim();
        const targetLeader = leadName;

        leaderNameDropdownButton.textContent = leaderName;

        if (leadName === "") {
          content.style.display = "flex";
        } else if (leaderNameText === targetLeader) {
          content.style.display = "flex";
        } else {
          content.style.display = "none";
        }
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", async function () {
  await getDataTotal();
  await getLeaderRevenue();
  await getReportLeaderMember("all");
  await getKpiReport();
  await getDailyLog();
  await badPartName();
  await goodPartName();

  const scrollWrapper = document.querySelector(".scroll-wrapper");
  const scrollContent = scrollWrapper.querySelector("#content4");

  function updateFade() {
    const scrollLeft = scrollContent.scrollLeft;
    const maxScrollLeft = scrollContent.scrollWidth - scrollContent.clientWidth;

    // Hilangkan fade kiri kalau sudah di awal
    if (scrollLeft <= 0) {
      scrollWrapper.classList.add("no-left");
    } else {
      scrollWrapper.classList.remove("no-left");
    }

    // Hilangkan fade kanan kalau sudah di akhir
    if (scrollLeft >= maxScrollLeft - 1) {
      scrollWrapper.classList.add("no-right");
    } else {
      scrollWrapper.classList.remove("no-right");
    }
  }

  // Jalankan saat scroll dan saat awal load
  scrollContent.addEventListener("scroll", updateFade);
  window.addEventListener("resize", updateFade);
  updateFade();

  sessionStorage.setItem("code", "all");

  // RENDER DATE
  const dateNow = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

  const spanDate = document.querySelector(".daily-log-header span.date");
  spanDate.textContent = dateNow;

  // HANDLE CONTENT3 DROPDOWN
  const statusPartDropdownButton = content5.querySelector(
    ".product-part-chooser .dropdown a.btn"
  );
  const statusPartDropdownItems = content5.querySelectorAll(
    ".product-part-chooser .dropdown ul li .dropdown-item"
  );

  statusPartDropdownItems.forEach((status) => {
    status.addEventListener("click", () => {
      const statusPart = status.textContent.trim();
      statusPartDropdownButton.textContent = statusPart;

      // HANDLE BAD AND GOOD PART NAME (VISIBLE NOT VISIBLE)
      const statusValue = status.dataset.value;
      const goodPart = content5.querySelector(".good-part-name-chooser");
      const badPart = content5.querySelector(".bad-part-name-chooser");

      if (statusValue === "bad") {
        goodPart.classList.add("hidden");
        badPart.classList.remove("hidden");
      } else if (statusValue === "good") {
        goodPart.classList.remove("hidden");
        badPart.classList.add("hidden");
      } else {
        goodPart.classList.remove("hidden");
        badPart.classList.remove("hidden");
      }

      // TAKE STATUS PART AND SAVED TO SESSION STORAGE
      sessionStorage.setItem("code", statusValue);
    });
  });

  // HANDLE CONTENT3 DATEPICKER
  const dateInputPicker = content5.querySelector("#datepicker");
  dateInputPicker.addEventListener("change", () => {
    if (dateInputPicker.value) {
      sessionStorage.setItem("date", dateInputPicker.value);
      getReportLeaderMember(sessionStorage.getItem("code"));
    }
  });
});

// HANDLE ACCORDIAN LEADER
function toggleDetails(headerElement) {
  const container = headerElement.parentElement;
  const content = container.querySelector(".leader-report-table");
  const content_footer = container.querySelector(".leader-report-footer");
  const arrow = headerElement.querySelector(".arrow-detail");

  if (
    content.classList.contains("hidden") &&
    content_footer.classList.contains("hidden")
  ) {
    content.classList.remove("hidden");
    content_footer.classList.remove("hidden");
  } else {
    content.classList.add("hidden");
    content_footer.classList.add("hidden");
  }

  if (arrow.classList.contains("rotate")) {
    arrow.classList.remove("rotate");
  } else {
    arrow.classList.add("rotate");
  }
}
