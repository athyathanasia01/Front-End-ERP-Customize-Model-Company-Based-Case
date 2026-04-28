import { formatDate, formatCurrency } from "../helper/formatHelper.js";

// CONTAINER ELEMENTS
const detailContentLeft = document.querySelector(
  "body .detail-container .detail-content .detail-content-left"
);
const detailContentRight = document.querySelector(
  "body .detail-container .detail-content .detail-content-right"
);

const detailTableHistory = document.querySelector(
  ".detail-history-content table tbody"
);

async function fetchBadPart(noro) {
  try {
    const query = `?params=${encodeURIComponent(noro)}`;
    const response = await fetch(`http://localhost:40800/badpart${query}`, {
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

    detailContentLeft.innerHTML = `
          <div class="detail-group">
            <label for="status-product" id="detail-label">Status</label>
            <span id="status-product">: Bad Part</span>
          </div>
          <div class="detail-group">
            <label for="no-ro-product" id="detail-label">No RO</label>
            <span id="no-ro-product">: ${data.no_ro}</span>
          </div>
          <div class="detail-group">
            <label for="pn-before-product" id="detail-label">Part Number Before</label>
            <span id="pn-before-product">: ${data.part_number_before}</span>
          </div>
          <div class="detail-group">
            <label for="pn-actual-product" id="detail-label">Part Number Actual</label>
            <span id="pn-actual-product">: ${data.part_number_actual}</span>
          </div>
          <div class="detail-group">
            <label for="sn-product" id="detail-label">Serial Number</label>
            <span id="sn-product">: ${data.serial_number}</span>
          </div>
          <div class="detail-group">
            <label for="machine-type-product" id="detail-label">Machine Type</label>
            <span id="machine-type-product">: ${data.machine_type}</span>
          </div>
          <div class="detail-group">
            <label for="wsid-product" id="detail-label">WSID</label>
            <span id="wsid-product">: ${data.wsid}</span>
          </div>
          <div class="detail-group">
            <label for="unit-name-product" id="detail-label">Unit Name</label>
            <span id="unit-name-product">: ${data.unit_name}</span>
          </div>
          <div class="detail-group">
            <label for="customer-product" id="detail-label">Customer</label>
            <span id="customer-product">: ${data.customer}</span>
          </div>
        `;

    detailContentRight.innerHTML = `
          <div class="detail-group">
            <label for="received-date-product" id="detail-label">Received Date</label>
            <span id="received-date-product">: ${formatDate(
              data.received_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="aging-product" id="detail-label">Aging</label>
            <span id="aging-product">: ${data.aging} day(s)</span>
          </div>
          <div class="detail-group">
            <label for="ce-name-product" id="detail-label">CE Name</label>
            <span id="ce-name-product">: ${data.ce_name}</span>
          </div>
          <div class="detail-group">
            <label for="engineer-name-product" id="detail-label">Engineer Name</label>
            <span id="engineer-name-product">: ${data.engineer_name}</span>
          </div>
          <div class="detail-group">
            <label for="remarks-product" id="detail-label">Remarks</label>
            <span id="remarks-product">: ${data.remarks}</span>
          </div>
          <div class="detail-group">
            <label for="unit-price-product" id="detail-label">Unit Price</label>
            <span id="unit-price-product">: ${formatCurrency(
              data.unit_price
            )}</span>
          </div>
          <div class="detail-group">
            <label for="engineer-note-product" id="detail-label">Engineer Notes</label>
            <span id="engineer-note-product">: ${data.status}</span>
          </div>
        `;

    detailTableHistory.innerHTML = data.history
      .map(
        (history) => `
          <tr>
            <td>${formatDate(history.received_date)}</td>
            <td>${
              history.send_to_log_date
                ? formatDate(history.send_to_log_date)
                : "null"
            }</td>
            <td>${history.prev}</td>
            <td>${history.dest}</td>
            <td>${
              history.engineer && history.engineer.trim() !== ""
                ? history.engineer
                : "-"
            }</td>
            <td>${
              history.note && history.note.trim() !== "" ? history.note : "-"
            }</td>
            <td>${history.sign}</td>
          </tr>
      `
      )
      .join("");
  } catch (error) {
    // Handle error here if needed
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function fetchGoodPart(noro) {
  try {
    const query = `?params=${encodeURIComponent(noro)}`;
    const response = await fetch(`http://localhost:40800/goodpart${query}`, {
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

    detailContentLeft.innerHTML = `
          <div class="detail-group">
            <label for="status-product" id="detail-label">Status</label>
            <span id="status-product">: Good Part</span>
          </div>
          <div class="detail-group">
            <label for="no-receipt-product" id="detail-label">No Receipt</label>
            <span id="no-receipt-product">: ${data.no_receipt}</span>
          </div>
          <div class="detail-group">
            <label for="no-ro-product" id="detail-label">No RO</label>
            <span id="no-ro-product">: ${data.no_ro}</span>
          </div>
          <div class="detail-group">
            <label for="pn-before-product" id="detail-label">Part Number Before</label>
            <span id="pn-before-product">: ${data.part_number_before}</span>
          </div>
          <div class="detail-group">
            <label for="pn-actual-product" id="detail-label">Part Number Actual</label>
            <span id="pn-actual-product">: ${data.part_number_actual}</span>
          </div>
          <div class="detail-group">
            <label for="sn-product" id="detail-label">Serial Number</label>
            <span id="sn-product">: ${data.serial_number}</span>
          </div>
          <div class="detail-group">
            <label for="machine-type-product" id="detail-label">Machine Type</label>
            <span id="machine-type-product">: ${data.machine_type}</span>
          </div>
          <div class="detail-group">
            <label for="wsid-product" id="detail-label">WSID</label>
            <span id="wsid-product">: ${data.wsid}</span>
          </div>
          <div class="detail-group">
            <label for="unit-name-product" id="detail-label">Unit Name</label>
            <span id="unit-name-product">: ${data.unit_name}</span>
          </div>
          <div class="detail-group">
            <label for="customer-product" id="detail-label">Customer</label>
            <span id="customer-product">: ${data.customer}</span>
          </div>
        `;

    detailContentRight.innerHTML = `
          <div class="detail-group">
            <label for="received-date-product" id="detail-label">Received Date</label>
            <span id="received-date-product">: ${formatDate(
              data.received_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="worked-date-product" id="detail-label">Worked Date</label>
            <span id="worked-date-product">: ${formatDate(
              data.work_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="send-to-log-date-product" id="detail-label">Send to Logistic Date</label>
            <span id="send-to-log-date-product">: ${formatDate(
              data.send_to_log_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="ce-name-product" id="detail-label">CE Name</label>
            <span id="ce-name-product">: ${data.ce_name}</span>
          </div>
          <div class="detail-group">
            <label for="engineer-name-product" id="detail-label">Engineer Name</label>
            <span id="engineer-name-product">: ${data.engineer_name}</span>
          </div>
          <div class="detail-group">
            <label for="remarks-product" id="detail-label">Remarks</label>
            <span id="remarks-product">: ${data.remarks}</span>
          </div>
          <div class="detail-group">
            <label for="unit-price-product" id="detail-label">Unit Price</label>
            <span id="unit-price-product">: ${formatCurrency(
              data.unit_price
            )}</span>
          </div>
          <div class="detail-group">
            <label for="engineer-note-product" id="detail-label">Engineer Notes</label>
            <span id="engineer-note-product">: ${data.status}</span>
          </div>
        `;

    detailTableHistory.innerHTML = data.history
      .map(
        (history) => `
          <tr>
            <td>${formatDate(history.received_date)}</td>
            <td>${
              history.send_to_log_date
                ? formatDate(history.send_to_log_date)
                : "null"
            }</td>
            <td>${history.prev}</td>
            <td>${history.dest}</td>
            <td>${
              history.engineer && history.engineer.trim() !== ""
                ? history.engineer
                : "-"
            }</td>
            <td>${
              history.note && history.note.trim() !== "" ? history.note : "-"
            }</td>
            <td>${history.sign}</td>
          </tr>
      `
      )
      .join("");
  } catch (error) {
    // Handle error here if needed
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function fetchUnrepairPart(noro) {
  try {
    const query = `?params=${encodeURIComponent(noro)}`;
    const response = await fetch(
      `http://localhost:40800/unrepairpart${query}`,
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

    detailContentLeft.innerHTML = `
          <div class="detail-group">
            <label for="status-product" id="detail-label">Status</label>
            <span id="status-product">: Unrepair Part</span>
          </div>
          <div class="detail-group">
            <label for="no-ro-product" id="detail-label">No RO</label>
            <span id="no-ro-product">: ${data.no_ro}</span>
          </div>
          <div class="detail-group">
            <label for="pn-before-product" id="detail-label">Part Number Before</label>
            <span id="pn-before-product">: ${data.part_number_before}</span>
          </div>
          <div class="detail-group">
            <label for="pn-actual-product" id="detail-label">Part Number Actual</label>
            <span id="pn-actual-product">: ${data.part_number_actual}</span>
          </div>
          <div class="detail-group">
            <label for="sn-product" id="detail-label">Serial Number</label>
            <span id="sn-product">: ${data.serial_number}</span>
          </div>
          <div class="detail-group">
            <label for="machine-type-product" id="detail-label">Machine Type</label>
            <span id="machine-type-product">: ${data.machine_type}</span>
          </div>
          <div class="detail-group">
            <label for="wsid-product" id="detail-label">WSID</label>
            <span id="wsid-product">: ${data.wsid}</span>
          </div>
          <div class="detail-group">
            <label for="unit-name-product" id="detail-label">Unit Name</label>
            <span id="unit-name-product">: ${data.unit_name}</span>
          </div>
          <div class="detail-group">
            <label for="customer-product" id="detail-label">Customer</label>
            <span id="customer-product">: ${data.customer}</span>
          </div>
        `;

    detailContentRight.innerHTML = `
          <div class="detail-group">
            <label for="received-date-product" id="detail-label">Received Date</label>
            <span id="received-date-product">: ${formatDate(
              data.received_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="worked-date-product" id="detail-label">Worked Date</label>
            <span id="worked-date-product">: ${formatDate(
              data.work_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="send-to-log-date-product" id="detail-label">Send to Logistic Date</label>
            <span id="send-to-log-date-product">: ${formatDate(
              data.send_to_log_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="ce-name-product" id="detail-label">CE Name</label>
            <span id="ce-name-product">: ${data.ce_name}</span>
          </div>
          <div class="detail-group">
            <label for="engineer-name-product" id="detail-label">Engineer Name</label>
            <span id="engineer-name-product">: ${data.engineer_name}</span>
          </div>
          <div class="detail-group">
            <label for="remarks-product" id="detail-label">Remarks</label>
            <span id="remarks-product">: ${data.remarks}</span>
          </div>
          <div class="detail-group">
            <label for="unit-price-product" id="detail-label">Unit Price</label>
            <span id="unit-price-product">: ${formatCurrency(
              data.unit_price
            )}</span>
          </div>
          <div class="detail-group">
            <label for="engineer-note-product" id="detail-label">Engineer Notes</label>
            <span id="engineer-note-product">: ${data.status}</span>
          </div>
        `;

    detailTableHistory.innerHTML = data.history
      .map(
        (history) => `
          <tr>
            <td>${formatDate(history.received_date)}</td>
            <td>${
              history.send_to_log_date
                ? formatDate(history.send_to_log_date)
                : "null"
            }</td>
            <td>${history.prev}</td>
            <td>${history.dest}</td>
            <td>${
              history.engineer && history.engineer.trim() !== ""
                ? history.engineer
                : "-"
            }</td>
            <td>${
              history.note && history.note.trim() !== "" ? history.note : "-"
            }</td>
            <td>${history.sign}</td>
          </tr>
      `
      )
      .join("");
  } catch (error) {
    // Handle error here if needed
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function fetchReturnPart(noro) {
  try {
    const query = `?params=${encodeURIComponent(noro)}`;
    const response = await fetch(`http://localhost:40800/returnpart${query}`, {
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

    detailContentLeft.innerHTML = `
          <div class="detail-group">
            <label for="status-product" id="detail-label">Status</label>
            <span id="status-product">: Return Part</span>
          </div>
          <div class="detail-group">
            <label for="no-receipt-product" id="detail-label">No Receipt</label>
            <span id="no-receipt-product">: ${data.no_receipt}</span>
          </div>
          <div class="detail-group">
            <label for="no-ro-product" id="detail-label">No RO</label>
            <span id="no-ro-product">: ${data.no_ro}</span>
          </div>
          <div class="detail-group">
            <label for="pn-before-product" id="detail-label">Part Number Before</label>
            <span id="pn-before-product">: ${data.part_number_before}</span>
          </div>
          <div class="detail-group">
            <label for="pn-actual-product" id="detail-label">Part Number Actual</label>
            <span id="pn-actual-product">: ${data.part_number_actual}</span>
          </div>
          <div class="detail-group">
            <label for="sn-product" id="detail-label">Serial Number</label>
            <span id="sn-product">: ${data.serial_number}</span>
          </div>
          <div class="detail-group">
            <label for="machine-type-product" id="detail-label">Machine Type</label>
            <span id="machine-type-product">: ${data.machine_type}</span>
          </div>
          <div class="detail-group">
            <label for="wsid-product" id="detail-label">WSID</label>
            <span id="wsid-product">: ${data.wsid}</span>
          </div>
          <div class="detail-group">
            <label for="unit-name-product" id="detail-label">Unit Name</label>
            <span id="unit-name-product">: ${data.unit_name}</span>
          </div>
          <div class="detail-group">
            <label for="customer-product" id="detail-label">Customer</label>
            <span id="customer-product">: ${data.customer}</span>
          </div>
        `;

    detailContentRight.innerHTML = `
          <div class="detail-group">
            <label for="received-date-product" id="detail-label">Received Date</label>
            <span id="received-date-product">: ${formatDate(
              data.received_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="worked-date-product" id="detail-label">Worked Date</label>
            <span id="worked-date-product">: ${formatDate(
              data.work_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="send-to-log-date-product" id="detail-label">Send to Logistic Date</label>
            <span id="send-to-log-date-product">: ${formatDate(
              data.send_to_log_date
            )}</span>
          </div>
          <div class="detail-group">
            <label for="ce-name-product" id="detail-label">CE Name</label>
            <span id="ce-name-product">: ${data.ce_name}</span>
          </div>
          <div class="detail-group">
            <label for="engineer-name-product" id="detail-label">Engineer Name</label>
            <span id="engineer-name-product">: ${data.engineer_name}</span>
          </div>
          <div class="detail-group">
            <label for="remarks-product" id="detail-label">Remarks</label>
            <span id="remarks-product">: ${data.remarks}</span>
          </div>
          <div class="detail-group">
            <label for="unit-price-product" id="detail-label">Unit Price</label>
            <span id="unit-price-product">: ${formatCurrency(
              data.unit_price
            )}</span>
          </div>
          <div class="detail-group">
            <label for="engineer-note-product" id="detail-label">Engineer Notes</label>
            <span id="engineer-note-product">: ${data.status}</span>
          </div>
        `;

    detailTableHistory.innerHTML = data.history
      .map(
        (history) => `
          <tr>
            <td>${formatDate(history.received_date)}</td>
            <td>${
              history.send_to_log_date
                ? formatDate(history.send_to_log_date)
                : "null"
            }</td>
            <td>${history.prev}</td>
            <td>${history.dest}</td>
            <td>${
              history.engineer && history.engineer.trim() !== ""
                ? history.engineer
                : "-"
            }</td>
            <td>${
              history.note && history.note.trim() !== "" ? history.note : "-"
            }</td>
            <td>${history.sign}</td>
          </tr>
      `
      )
      .join("");
  } catch (error) {
    // Handle error here if needed
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

window.addEventListener("DOMContentLoaded", function () {
  if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const noRO = params.get("noro");

  const previousPage = localStorage.getItem("prevPage");

  const backButton = document.getElementById("back-button");

  if (previousPage === "bad") {
    fetchBadPart(noRO);
  } else if (previousPage === "good") {
    fetchGoodPart(noRO);
  } else if (previousPage === "return") {
    fetchReturnPart(noRO);
  } else if (previousPage === "unrepair") {
    fetchUnrepairPart(noRO);
  }

  backButton.addEventListener("click", () => {
    sessionStorage.setItem("selectedPage", previousPage);
    localStorage.removeItem("prevPage");

    window.location.href = "../section/home.html";
  });
});
