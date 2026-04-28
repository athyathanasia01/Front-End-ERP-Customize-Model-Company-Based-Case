let userRole = null;

function applyRoleRestrictions() {
  if (!["admin", "qc"].includes(userRole)) {
    const updateButton = document.getElementById("updateNewProduct");
    const editButton = document.querySelectorAll("button.edit");

    if (updateButton) updateButton.classList.add("hidden");
    editButton.forEach((btn) => btn.classList.add("hidden"));
  }
}

async function getProfile() {
  try {
    const response = await fetch("http://localhost:40800/profile", {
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
    const profile = responseData.profile;
    userRole = profile.role;

    applyRoleRestrictions();

    // ELEMENT PROFILE USER
    const dropdownProfile = document.querySelector(".dropdown-profile .btn");
    dropdownProfile.textContent = profile.username;
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// HANDLE TABLE AT HOME SECTION
const dropdownItems = document.querySelectorAll(".dropdown-item");
const dropdownButton = document.querySelector(".dropdown .btn");
const headerContent = document.querySelector(".header-content");

let badData = [];
let goodData = [];
let unrepairData = [];
let returnData = [];

const perPage = 50;
let currentBadPage = 1;
let currentGoodPage = 1;
let currentUnrepairPage = 1;
let currentReturnPage = 1;

// ADD NEW PRODUCT FUNCTION
async function addNewProduct() {
  let loading;
  try {
    loading = document.createElement("div");
    loading.id = "loading-overlay";
    loading.style.position = "fixed";
    loading.style.top = 0;
    loading.style.left = 0;
    loading.style.width = "100%";
    loading.style.height = "100%";
    loading.style.background = "rgba(0,0,0,0.3)";
    loading.style.display = "flex";
    loading.style.alignItems = "center";
    loading.style.justifyContent = "center";
    loading.style.zIndex = 9999;
    loading.textContent = "Loading...";
    document.body.appendChild(loading);

    const response = await fetch("http://localhost:40800/badparts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const result = await response.json();
    document.body.removeChild(loading);

    if (!response.ok || result.failed) {
      // Non-blocking notification
      showNotification("red", result.error || "Failed to add new product");
      return;
    }

    // Non-blocking success notification
    showNotification(
      "green",
      `Data inserted successfully. Total rows: ${result.total_data}`
    );
    fetchBadData();
  } catch (error) {
    console.error("Error adding new product:", error);
    showNotification(
      "red",
      "Failed to add new product. Please try again later."
    );
  } finally {
    if (loading) {
      document.body.removeChild(loading);
    }
  }
}

function showNotification(color, message) {
  const div = document.createElement("div");
  div.style.position = "fixed";
  div.style.bottom = "20px";
  div.style.right = "20px";
  div.style.padding = "10px 20px";
  div.style.background = color;
  div.style.color = "#fff";
  div.textContent = message;
  document.body.appendChild(div);
  setTimeout(() => document.body.removeChild(div), 3000);
}

// FETCH DATA BAD PART
async function fetchBadData(sort = "DESC") {
  try {
    let url = `http://localhost:40800/badparts?`;
    const unit_name = localStorage.getItem("unitname");
    const engineer_name = localStorage.getItem("engineername");
    if (unit_name !== null) {
      url += `unit_name=${encodeURIComponent(unit_name)}&`;
    }
    if (engineer_name !== null) {
      url += `engineer_name=${encodeURIComponent(engineer_name)}&`;
    }
    url += `sort=${sort}`;
    const token = localStorage.getItem("token");
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch bad part data");
    }

    const result = await response.json();
    badData = result.data || [];
    renderTableBad();
  } catch (error) {
    console.error("Error fetching bad part data:", error);
    alert("Failed to fetch bad part data. Please try again later!");
  }
}

// FETCH DATA GOOD PART
async function fetchGoodData(sort = "DESC") {
  try {
    let url = `http://localhost:40800/goodparts?`;
    const unit_name = localStorage.getItem("unitname");
    const engineer_name = localStorage.getItem("engineername");
    if (unit_name !== null) {
      url += `unit_name=${encodeURIComponent(unit_name)}&`;
    }
    if (engineer_name !== null) {
      url += `engineer_name=${encodeURIComponent(engineer_name)}&`;
    }
    url += `sort=${sort}`;
    const token = localStorage.getItem("token");
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch good part data");
    }

    const result = await response.json();
    goodData = result.data || [];
    renderTableGood();
  } catch (error) {
    console.error("Error fetching good part dataL", error);
    alert("Failed to fetch good part data. Please try again later!");
  }
}

// FETCH DATA UNREPAIR PART
async function fetchUnrepairData(sort = "DESC") {
  try {
    let url = `http://localhost:40800/unrepairparts?`;
    const unit_name = localStorage.getItem("unitname");
    const engineer_name = localStorage.getItem("engineername");
    if (unit_name !== null) {
      url += `unit_name=${encodeURIComponent(unit_name)}&`;
    }
    if (engineer_name !== null) {
      url += `engineer_name=${encodeURIComponent(engineer_name)}&`;
    }
    url += `sort=${sort}`;
    const token = localStorage.getItem("token");
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch unrepair part data");
    }

    const result = await response.json();
    unrepairData = result.data || [];
    renderTableUnrepair();
  } catch (error) {
    console.error("Error fetching unrepair part dataL", error);
    alert("Failed to fetch unrepair part data. Please try again later!");
  }
}

// FETCH DATA RETURN PART
async function fetchReturnData(sort = "DESC") {
  try {
    let url = `http://localhost:40800/returnparts?`;
    const unit_name = localStorage.getItem("unitname");
    const engineer_name = localStorage.getItem("engineername");
    if (unit_name !== null) {
      url += `unit_name=${encodeURIComponent(unit_name)}&`;
    }
    if (engineer_name !== null) {
      url += `engineer_name=${encodeURIComponent(engineer_name)}&`;
    }
    url += `sort=${sort}`;
    const token = localStorage.getItem("token");
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch return part data");
    }

    const result = await response.json();
    returnData = result.data || [];
    renderTableReturn();
  } catch (error) {
    console.error("Error fetching return part data", error);
    alert("Failed to fetch return part data. Please try again later!");
  }
}

// FETCH DISTINCT ENGINEER NAME
async function fetchEngineerName() {
  try {
    const response = await fetch("http://localhost:40800/qcuser", {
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
    const headerContent = document.querySelector(".header-content");
    const engineerNameDropdownButton = headerContent.querySelector(
      ".engineer-name-chooser .dropdown a.btn"
    );
    const engineerNameDropdown = headerContent.querySelector(
      ".engineer-name-chooser div.dropdown ul.dropdown-menu"
    );
    engineerNameDropdown.innerHTML =
      '<li><a class="dropdown-item" href="#" data-value="">All Engineer</a></li>';
    engineerNameDropdown.insertAdjacentHTML(
      "beforeend",
      data
        .map(
          (engineer) => `
        <li><a class="dropdown-item" href="#" data-value="${engineer}">${engineer}</a></li>
      `
        )
        .join("")
    );

    // HANDLE ITEM BAD PART CLICKED
    const engineerNameDropdownItems = headerContent.querySelectorAll(
      ".engineer-name-chooser .dropdown ul.dropdown-menu li a.dropdown-item"
    );
    engineerNameDropdownItems.forEach((item) => {
      item.addEventListener("click", () => {
        const engineer = item.dataset.value;
        if (engineer !== "") {
          localStorage.setItem("engineername", engineer);
        } else {
          localStorage.removeItem("engineername");
        }

        const engineerName = item.textContent.trim();
        engineerNameDropdownButton.textContent = engineerName;

        const selectedPage = localStorage.getItem("selectedPage");

        const fetchMap = {
          bad: fetchBadData,
          good: fetchGoodData,
          return: fetchReturnData,
          unrepair: fetchUnrepairData,
        };

        if (fetchMap[selectedPage]) {
          fetchMap[selectedPage](localStorage.getItem("sort"));
        }
      });
    });
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// FETCH DISTINCT PARTNAME
async function fetchBadPartName() {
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
    const headerContent = document.querySelector(".header-content");
    const partNameDropdownButton = headerContent.querySelector(
      ".part-name-chooser .dropdown a.btn"
    );
    const partNameDropdown = headerContent.querySelector(
      ".part-name-chooser div.dropdown ul.dropdown-menu"
    );
    partNameDropdown.innerHTML =
      '<li><a class="dropdown-item" href="#" data-value="">All Part Name</a></li>';
    partNameDropdown.insertAdjacentHTML(
      "beforeend",
      data
        .map(
          (partname) => `
        <li><a class="dropdown-item" href="#" data-value="${partname}">${partname}</a></li>
      `
        )
        .join("")
    );

    // HANDLE ITEM BAD PART CLICKED
    const partNameDropdownItems = headerContent.querySelectorAll(
      ".part-name-chooser .dropdown ul.dropdown-menu li a.dropdown-item"
    );
    partNameDropdownItems.forEach((item) => {
      item.addEventListener("click", () => {
        const partName = item.dataset.value;
        if (partName !== "") {
          localStorage.setItem("unitname", partName);
        } else {
          localStorage.removeItem("unitname");
        }

        const partNameText = item.textContent.trim();
        partNameDropdownButton.textContent = partNameText;
        fetchBadData(localStorage.getItem("sort"));
      });
    });
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function fetchGoodPartName() {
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
    const headerContent = document.querySelector(".header-content");
    const partNameDropdownButton = headerContent.querySelector(
      ".part-name-chooser .dropdown a.btn"
    );
    const partNameDropdown = headerContent.querySelector(
      ".part-name-chooser div.dropdown ul.dropdown-menu"
    );
    partNameDropdown.innerHTML =
      '<li><a class="dropdown-item" href="#" data-value="">All Part Name</a></li>';
    partNameDropdown.insertAdjacentHTML(
      "beforeend",
      data
        .map(
          (partname) => `
        <li><a class="dropdown-item" href="#" data-value="${partname}">${partname}</a></li>
      `
        )
        .join("")
    );

    // HANDLE ITEM GOOD PART CLICKED
    const partNameDropdownItems = headerContent.querySelectorAll(
      ".part-name-chooser .dropdown ul.dropdown-menu li a.dropdown-item"
    );
    partNameDropdownItems.forEach((item) => {
      item.addEventListener("click", () => {
        const partName = item.dataset.value;
        if (partName !== "") {
          localStorage.setItem("unitname", partName);
        } else {
          localStorage.removeItem("unitname");
        }

        const partNameText = item.textContent.trim();
        partNameDropdownButton.textContent = partNameText;
        fetchGoodData(localStorage.getItem("sort"));
      });
    });
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function fetchReturnPartName() {
  try {
    const response = await fetch("http://localhost:40800/return/unitname", {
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

    // RENDER RETURN PART NAME DROPDOWN
    const headerContent = document.querySelector(".header-content");
    const partNameDropdownButton = headerContent.querySelector(
      ".part-name-chooser .dropdown a.btn"
    );
    const partNameDropdown = headerContent.querySelector(
      ".part-name-chooser div.dropdown ul.dropdown-menu"
    );
    partNameDropdown.innerHTML =
      '<li><a class="dropdown-item" href="#" data-value="">All Part Name</a></li>';
    partNameDropdown.insertAdjacentHTML(
      "beforeend",
      data
        .map(
          (partname) => `
        <li><a class="dropdown-item" href="#" data-value="${partname}">${partname}</a></li>
      `
        )
        .join("")
    );

    // HANDLE ITEM RETURN PART CLICKED
    const partNameDropdownItems = headerContent.querySelectorAll(
      ".part-name-chooser .dropdown ul.dropdown-menu li a.dropdown-item"
    );
    partNameDropdownItems.forEach((item) => {
      item.addEventListener("click", () => {
        const partName = item.dataset.value;
        if (partName !== "") {
          localStorage.setItem("unitname", partName);
        } else {
          localStorage.removeItem("unitname");
        }

        const partNameText = item.textContent.trim();
        partNameDropdownButton.textContent = partNameText;
        fetchReturnData(localStorage.getItem("sort"));
      });
    });
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function fetchUnrepairPartName() {
  try {
    const response = await fetch("http://localhost:40800/unrepair/unitname", {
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

    // RENDER UNREPAIR PART NAME DROPDOWN
    const headerContent = document.querySelector(".header-content");
    const partNameDropdownButton = headerContent.querySelector(
      ".part-name-chooser .dropdown a.btn"
    );
    const partNameDropdown = headerContent.querySelector(
      ".part-name-chooser div.dropdown ul.dropdown-menu"
    );
    partNameDropdown.innerHTML =
      '<li><a class="dropdown-item" href="#" data-value="">All Part Name</a></li>';
    partNameDropdown.insertAdjacentHTML(
      "beforeend",
      data
        .map(
          (partname) => `
        <li><a class="dropdown-item" href="#" data-value="${partname}">${partname}</a></li>
      `
        )
        .join("")
    );

    // HANDLE ITEM UNREPAIR PART CLICKED
    const partNameDropdownItems = headerContent.querySelectorAll(
      ".part-name-chooser .dropdown ul.dropdown-menu li a.dropdown-item"
    );
    partNameDropdownItems.forEach((item) => {
      item.addEventListener("click", () => {
        const partName = item.dataset.value;
        if (partName !== "") {
          localStorage.setItem("unitname", partName);
        } else {
          localStorage.removeItem("unitname");
        }

        const partNameText = item.textContent.trim();
        partNameDropdownButton.textContent = partNameText;
        fetchUnrepairData(localStorage.getItem("sort"));
      });
    });
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function goToDetail(prevPage, noRO) {
  //prevPage, destinyPage, noRO

  localStorage.setItem("prevPage", prevPage);
  localStorage.setItem("destinyPage", "detail");

  window.location.href = `../otherpage/detail.html?noro=${encodeURIComponent(
    noRO
  )}`;

  console.log("ke halaman detail");
}

function goToEdit(prevPage, noRO) {
  //prevPage, destinyPage, noRO

  localStorage.setItem("prevPage", prevPage);
  localStorage.setItem("destinyPage", "edit");

  window.location.href = `../otherpage/edit.html?noro=${encodeURIComponent(
    noRO
  )}`;
}

function renderTableBad(page = 1) {
  currentBadPage = page;
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const pageData = badData.slice(start, end);

  document.querySelector(
    ".table-content#badpart div span#total-products"
  ).textContent = badData.length.toString();

  const tbody = document.querySelector(`#badpart table tbody`);

  tbody.innerHTML = pageData
    .map(
      (data) => `
          <tr>
            <td>${data.no_ro}</td>
            <td>${data.part_number_actual}</td>
            <td>${data.part_number_before}</td>
            <td>${data.serial_number}</td>
            <td>${data.wsid}</td>
            <td>${data.unit_name}</td>
            <td>${data.status}</td>
            <td>${formatDate(data.received_date)}</td>
            <td>${data.aging} day(s)</td>
            <td>
              <button class="btn see-detail"
                data-prev="bad"
                data-noro="${data.no_ro}"
              ><strong>See detail</strong></button>
              <button class="btn edit"
                data-prev="bad"
                data-noro="${data.no_ro}"
              ><i class="fa fa-pen fa-3xs" style="currentColor"></i></button>
            </td>
          </tr>
        `
    )
    .join("");

  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const prevPage = btn.dataset.prev;
    const noRO = btn.dataset.noro;

    if (btn.classList.contains("see-detail")) {
      goToDetail(prevPage, noRO);
    } else if (btn.classList.contains("edit")) {
      goToEdit(prevPage, noRO);
    }
  });

  renderPagination(
    "#badpart div nav ul.pagination",
    "badpart",
    currentBadPage,
    renderTableBad
  );
  applyRoleRestrictions();
}

function renderTableGood(page = 1) {
  currentGoodPage = page;
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const pageData = goodData.slice(start, end);

  document.querySelector(
    ".table-content#goodpart div span#total-products"
  ).textContent = goodData.length.toString();

  const tbody = document.querySelector(`#goodpart table tbody`);

  tbody.innerHTML = pageData
    .map(
      (data) => `
          <tr>
            <td>${data.no_receipt}</td>
            <td>${data.no_ro}</td>
            <td>${data.part_number_actual}</td>
            <td>${data.part_number_before}</td>
            <td>${data.serial_number}</td>
            <td>${data.unit_name}</td>
            <td>${data.status}</td>
            <td>${formatDate(data.send_to_log_date)}</td>
            <td>
              <button class="btn see-detail"
                data-prev="good"
                data-noro="${data.no_ro}"
              ><strong>See detail</strong></button>
              <button class="btn edit ${data.active ? "" : "hidden"}"
                data-prev="good"
                data-noro="${data.no_ro}"
              ><i class="fa fa-pen fa-3xs"></i></button>
            </td>
          </tr>
        `
    )
    .join("");

  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const prevPage = btn.dataset.prev;
    const noRO = btn.dataset.noro;

    if (btn.classList.contains("see-detail")) {
      goToDetail(prevPage, noRO);
    } else if (btn.classList.contains("edit")) {
      goToEdit(prevPage, noRO);
    }
  });

  renderPagination(
    "#goodpart div nav ul.pagination",
    "goodpart",
    currentGoodPage,
    renderTableGood
  );
  applyRoleRestrictions();
}

function renderTableUnrepair(page = 1) {
  currentUnrepairPage = page;
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const pageData = unrepairData.slice(start, end);

  document.querySelector(
    ".table-content#unrepairpart div span#total-products"
  ).textContent = unrepairData.length.toString();

  const tbody = document.querySelector(`#unrepairpart table tbody`);

  tbody.innerHTML = pageData
    .map(
      (data) => `
          <tr>
            <td>${data.no_ro}</td>
            <td>${data.part_number_actual}</td>
            <td>${data.part_number_before}</td>
            <td>${data.unit_name}</td>
            <td>${data.serial_number}</td>
            <td>${data.status}</td>
            <td>${formatDate(data.received_date)}</td>
            <td>${formatDate(data.send_to_log_date)}</td>
            <td>
              <button class="btn see-detail"
                data-prev="unrepair"
                data-noro="${data.no_ro}"
              ><strong>See detail</strong></button>
            </td>
          </tr>
        `
    )
    .join("");

  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const prevPage = btn.dataset.prev;
    const noRO = btn.dataset.noro;

    if (btn.classList.contains("see-detail")) {
      goToDetail(prevPage, noRO);
    }
  });

  renderPagination(
    "#unrepairpart div nav ul.pagination",
    "unrepairpart",
    currentUnrepairPage,
    renderTableUnrepair
  );
}

function renderTableReturn(page = 1) {
  currentReturnPage = page;
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const pageData = returnData.slice(start, end);

  document.querySelector(
    ".table-content#returnpart div span#total-products"
  ).textContent = returnData.length.toString();

  const tbody = document.querySelector(`#returnpart table tbody`);

  tbody.innerHTML = pageData
    .map(
      (data) => `
          <tr>
            <td>${data.no_receipt}</td>
            <td>${data.no_ro}</td>
            <td>${data.part_number_actual}</td>
            <td>${data.part_number_before}</td>
            <td>${data.unit_name}</td>
            <td>${data.serial_number}</td>
            <td>${data.status}</td>
            <td>${formatDate(data.send_to_log_date)}</td>
            <td>
              <button class="btn see-detail"
                data-prev="return"
                data-noro="${data.no_ro}"
              ><strong>See detail</strong></button>
              <button class="btn edit"
                data-prev="return"
                data-noro="${data.no_ro}"
              ><i class="fa fa-pen fa-3xs"></i></button>
            </td>
          </tr>
        `
    )
    .join("");

  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const prevPage = btn.dataset.prev;
    const noRO = btn.dataset.noro;

    if (btn.classList.contains("see-detail")) {
      goToDetail(prevPage, noRO);
    } else if (btn.classList.contains("edit")) {
      goToEdit(prevPage, noRO);
    }
  });

  renderPagination(
    "#returnpart div nav ul.pagination",
    "returnpart",
    currentReturnPage,
    renderTableReturn
  );
  applyRoleRestrictions();
}

function renderPagination(containerId, dataId, currentPage, callback) {
  const totalData =
    dataId === "badpart"
      ? badData.length
      : dataId === "goodpart"
      ? goodData.length
      : dataId === "unrepairpart"
      ? unrepairData.length
      : dataId === "returnpart"
      ? returnData.length
      : 0;
  const totalPages = Math.ceil(totalData / perPage);
  const container = document.querySelector(containerId);
  container.innerHTML = "";

  const createPageItem = (page, text = page) => {
    const link = document.createElement("a");
    link.href = "#";
    link.textContent = text;
    link.dataset.page = page;
    link.classList.add("page-link");
    if (page === currentPage) link.classList.add("active");
    return link;
  };

  const maxVisible = 7;

  container.appendChild(createPageItem(1));

  if (currentPage > maxVisible) {
    container.appendChild(document.createTextNode("..."));
  }

  let start = Math.max(2, currentPage - 2);
  let end = Math.min(totalPages - 1, currentPage + 2);

  for (let i = start; i <= end; i++) {
    container.appendChild(createPageItem(i));
  }

  if (currentPage < totalPages - (maxVisible - 1)) {
    container.appendChild(document.createTextNode("..."));
  }

  if (totalPages > 1) {
    container.appendChild(createPageItem(totalPages));
  }

  container.querySelectorAll(".page-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();

      const page = parseInt(e.target.dataset.page);
      callback(page);
    });
  });
}

async function renderSelectedPage(selectedPage) {
  // Sembunyikan semua dulu
  document
    .querySelectorAll(".table-content")
    .forEach((content) => (content.style.display = "none"));

  await fetchEngineerName();
  if (selectedPage === "bad") {
    // headerContent.style.backgroundColor = "#A93234";
    dropdownButton.textContent = "Bad Part";
    document.getElementById("badpart").style.display = "flex";
    await fetchBadData();
    await fetchBadPartName();
  } else if (selectedPage === "good") {
    // headerContent.style.backgroundColor = "#3238A9";
    dropdownButton.textContent = "Good Part";
    document.getElementById("goodpart").style.display = "flex";
    await fetchGoodData();
    await fetchGoodPartName();
  } else if (selectedPage === "unrepair") {
    // headerContent.style.backgroundColor = "#595959";
    dropdownButton.textContent = "Unrepair Part";
    document.getElementById("unrepairpart").style.display = "flex";
    await fetchUnrepairData();
    await fetchUnrepairPartName();
  } else if (selectedPage === "return") {
    // headerContent.style.backgroundColor = "#A9A932";
    dropdownButton.textContent = "Return Part";
    document.getElementById("returnpart").style.display = "flex";
    await fetchReturnData();
    await fetchReturnPartName();
  }
}

function syncSortButton() {
  const sortButton = document.getElementById("btn-sort-filter");
  const sort = localStorage.getItem("sort") || "DESC";

  if (sort === "DESC") {
    sortButton.value = "desc";
    sortButton.textContent = "Old 👉 New";
  } else {
    sortButton.value = "asc";
    sortButton.textContent = "New 👉 Old";
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  await getProfile();
  localStorage.setItem("sort", "DESC");
  localStorage.removeItem("unitname");
  localStorage.removeItem("engineername");

  const dropdownItems = document.querySelectorAll(".dropdown-item");
  const dropdownButton = document.querySelector(".dropdown .btn");

  // HANDLE TOOLTIP
  const tooltipTriggerList = document.querySelectorAll(
    '[data-bs-toggle="tooltip"'
  );
  tooltipTriggerList.forEach((tip) => {
    new bootstrap.Tooltip(tip);
  });

  // HANDLE UPDATE DATA BUTTON
  const updateButton = document.getElementById("updateNewProduct");
  updateButton.addEventListener("click", () => {
    addNewProduct();
  });

  // HANDLE DROPDOWN PART ITEM
  dropdownItems.forEach((item) => {
    item.addEventListener("click", async () => {
      const selectedPage = item.dataset.value;
      localStorage.setItem("selectedPage", selectedPage);
      const partNameDropdownButton = headerContent.querySelector(
        ".part-name-chooser .dropdown a.btn"
      );
      partNameDropdownButton.textContent = "All Part Name";
      localStorage.removeItem("unitname");

      localStorage.setItem("sort", "DESC");
      await renderSelectedPage(selectedPage);

      await syncSortButton();
    });
  });

  const initialPage = localStorage.getItem("selectedPage") || "bad";
  // set dropdown UI ke "bad"
  dropdownButton.value = initialPage;

  await renderSelectedPage(initialPage);
  syncSortButton();

  // HANDLE SORTING BUTTON
  const sortButton = document.getElementById("btn-sort-filter");
  sortButton.addEventListener("click", () => {
    const sortValue = sortButton.value;
    const selectedPage = localStorage.getItem("selectedPage");

    let newSort;
    if (sortValue === "desc") {
      newSort = "ASC";
    } else {
      newSort = "DESC";
    }

    localStorage.setItem("sort", newSort);
    syncSortButton();

    const fetchMap = {
      bad: fetchBadData,
      good: fetchGoodData,
      return: fetchReturnData,
      unrepair: fetchUnrepairData,
    };

    if (fetchMap[selectedPage]) {
      fetchMap[selectedPage](newSort);
    }
  });
});
