import { formatDateForInput, formatCurrency } from "../helper/formatHelper.js";

let user = "";
let statusNow = "";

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
    user = responseData.profile.username;
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// Function to fetch all engineer
async function fetchQCUser() {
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

    return responseData.data;
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
    return null;
  }
}

// Function to Fetch Detail Bad Part from API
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

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message);
    }

    const data = responseData.data;

    const editContentLeft = document.querySelector(
      "body form.detail-container .detail-content .edit-content-left"
    );
    const editContentRight = document.querySelector(
      "body form.detail-container .detail-content .edit-content-right"
    );

    const qcUser = await fetchQCUser();

    // Contain of Edit Content Left
    editContentLeft.innerHTML = `
        <div class="edit-group">
            <label for="status-product" id="detail-label">Status</label>
            <div class="dropdown status">
              <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                Bad Part
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item part" href="#" data-value="bad">Bad Part</a></li>
                <li><a class="dropdown-item part" href="#" data-value="good">Good Part</a></li>
                <li><a class="dropdown-item part" href="#" data-value="unrepair">Unrepair Part</a></li>
                <li><a class="dropdown-item part" href="#" data-value="return">Return Part</a></li>
              </ul>
            </div>
        </div>
        <div class="edit-group hidden">
            <label for="no-receipt-product" id="detail-label">No Receipt</label>
            <input type="text" placeholder="No Receipt" class="edit-detail-controller" id="input-no-receipt">
        </div>
        <div class="edit-group">
            <label for="no-ro-product" id="detail-label">No RO</label>
            <input type="text" placeholder="No RO" class="edit-detail-controller" id="input-no-ro" value="${data.no_ro}">
        </div>
        <div class="edit-group">
            <label for="pn-before-product" id="detail-label">Part Number Before</label>
            <input type="text" placeholder="Part Number Before" class="edit-detail-controller" id="input-pn-before" value="${data.part_number_before}">
        </div>
        <div class="edit-group">
            <label for="pn-actual-product" id="detail-label">Part Number Actual</label>
            <input type="text" placeholder="Part Number Before" class="edit-detail-controller" id="input-pn-actual" value="${data.part_number_actual}">
        </div>
        <div class="edit-group">
            <label for="sn-product" id="detail-label">Serial Number</label>
            <input type="text" placeholder="Serial Number" class="edit-detail-controller" id="input-sn" value="${data.serial_number}">
        </div>
        <div class="edit-group">
            <label for="machine-type-product" id="detail-label">Machine Type</label>
            <input type="text" placeholder="Machine Type" class="edit-detail-controller" id="input-machine-type" value="${data.machine_type}">
        </div>
        <div class="edit-group">
            <label for="wsid-product" id="detail-label">WSID</label>
            <input type="text" placeholder="WSID" class="edit-detail-controller" id="input-wsid" value="${data.wsid}">
        </div>
        <div class="edit-group">
            <label for="unit-name-product" id="detail-label">Unit Name</label>
            <input type="text" placeholder="Unit Name" class="edit-detail-controller" id="input-unit-name" value="${data.unit_name}">
        </div>
        <div class="edit-group">
            <label for="customer-product" id="detail-label">Customer</label>
            <input type="text" placeholder="Customer" class="edit-detail-controller" id="input-customer" value="${data.customer}">
        </div>
        `;

    // Contain of Edit Content Right
    editContentRight.innerHTML = `
          <div class="edit-group hidden">
            <label for="worked-date-product" id="detail-label">Worked Date</label>
            <input type="date" placeholder="12/08/2025" class="edit-detail-controller" id="input-worked-date">
          </div>
          <div class="edit-group hidden">
            <label for="send-to-log-date-product" id="detail-label">Send to Logistic Date</label>
            <input type="date" placeholder="12/08/2025" class="edit-detail-controller" id="input-send-to-log-date">
          </div>
          <div class="edit-group">
            <label for="received-date-product" id="detail-label">Received Date</label>
            <input type="date" placeholder="12/08/2025" class="edit-detail-controller" id="input-received-date" value="${formatDateForInput(
              data.received_date
            )}">
          </div>
          <div class="edit-group">
            <label for="ce-name-product" id="detail-label">CE Name</label>
            <input type="text" placeholder="CE Name" class="edit-detail-controller" id="input-ce-name" value="${
              data.ce_name
            }">
          </div>
          <div class="edit-group">
            <label for="engineer-name-product" id="detail-label">Engineer Name</label>
            <div class="dropdown engineer">
              <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                ${data.engineer_name}
              </a>
              <ul class="dropdown-menu">
                ${qcUser
                  .map(
                    (qc) => `
                  <li><a class="dropdown-item eng" href="#">${qc}</a></li>
                `
                  )
                  .join("")}
              </ul>
            </div>
          </div>
          <div class="edit-group">
            <label for="remarks-product" id="detail-label">Remarks</label>
            <input type="text" placeholder="Remarks" class="edit-detail-controller" id="input-remarks" value="${
              data.remarks
            }">
          </div>
          <div class="edit-group">
            <label for="remarks-product" id="detail-label">Unit Price</label>
            <div class="input-group">
              <span class="input-group-text">Rp</span>
              <input type="text" class="form-control" aria-label="Amount (to the nearest rupiah)" id="input-unit-price" value="${
                data.unit_price
              }">
            </div>
          </div>
          <div class="edit-group">
            <label for="engineer-note-product" id="detail-label">Engineer Notes</label>
            <div class="dropdown note-bad">
              <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                ${data.status}
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item bad-note" href="#" data-value="bad1">In Progress</a></li>
                <li><a class="dropdown-item bad-note" href="#" data-value="bad2">Hold</a></li>
                <li><a class="dropdown-item bad-note" href="#" data-value="bad3">Cancel</a></li>
              </ul>
              </div>
              <div class="dropdown note-good hidden">
                <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  B1
                </a>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item good-note" href="#" data-value="good1">B1</a></li>
                  <li><a class="dropdown-item good-note" href="#" data-value="good2">B2</a></li>
                  <li><a class="dropdown-item good-note" href="#" data-value="good3">Cassette</a></li>
                </ul>
              </div>
              <input type="text" placeholder="Engineer Notes" class="edit-detail-controller hidden" id="input-engineer-notes" value="${
                data.status
              }">
            </div>
        `;

    const dropdownNoteBad = document.querySelector(".dropdown.note-bad");
    const dropdownNoteGood = document.querySelector(".dropdown.note-good");
    const inputEngineerNote = document.getElementById("input-engineer-notes");
    const dropdownEngineerItem =
      document.querySelectorAll(".dropdown-item.eng");
    const dropdownPartsItem = document.querySelectorAll(".dropdown-item.part");
    const dropdownBadNoteItems = document.querySelectorAll(
      ".dropdown-item.bad-note"
    );
    const dropdownGoodNoteItems = document.querySelectorAll(
      ".dropdown-item.good-note"
    );

    // HANDLE DROPDOWN ENGINEER NAME
    dropdownEngineerItem.forEach((item) => {
      item.addEventListener("click", () => {
        const selectedTextContent = item.textContent;

        const btn = item.closest(".dropdown").querySelector("a.btn");
        btn.textContent = selectedTextContent;
      });
    });

    // HANDLE DROPDOWN PARTS ITEM
    dropdownPartsItem.forEach((item) => {
      item.addEventListener("click", () => {
        const selectedText = item.dataset.value;
        const selectedTextContent = item.textContent;
        statusNow = selectedText;

        const btn = item.closest(".dropdown").querySelector("a.btn");
        btn.textContent = selectedTextContent;

        if (selectedText === "bad") {
          document
            .getElementById("input-no-receipt")
            .closest(".edit-group")
            .classList.add("hidden");

          document
            .getElementById("input-worked-date")
            .closest(".edit-group")
            .classList.add("hidden");

          document
            .getElementById("input-send-to-log-date")
            .closest(".edit-group")
            .classList.add("hidden");

          dropdownNoteBad.classList.remove("hidden");
          dropdownNoteGood.classList.add("hidden");
          inputEngineerNote.classList.add("hidden");
        } else if (selectedText === "good") {
          document
            .getElementById("input-no-receipt")
            .closest(".edit-group")
            .classList.remove("hidden");

          document
            .getElementById("input-worked-date")
            .closest(".edit-group")
            .classList.remove("hidden");

          document
            .getElementById("input-send-to-log-date")
            .closest(".edit-group")
            .classList.remove("hidden");

          dropdownNoteBad.classList.add("hidden");
          dropdownNoteGood.classList.remove("hidden");
          inputEngineerNote.classList.add("hidden");
        } else if (selectedText === "unrepair") {
          document
            .getElementById("input-no-receipt")
            .closest(".edit-group")
            .classList.add("hidden");

          document
            .getElementById("input-worked-date")
            .closest(".edit-group")
            .classList.remove("hidden");

          document
            .getElementById("input-send-to-log-date")
            .closest(".edit-group")
            .classList.remove("hidden");

          dropdownNoteBad.classList.add("hidden");
          dropdownNoteGood.classList.add("hidden");
          inputEngineerNote.classList.remove("hidden");
        } else if (selectedText === "return") {
          document
            .getElementById("input-no-receipt")
            .closest(".edit-group")
            .classList.remove("hidden");

          document
            .getElementById("input-worked-date")
            .closest(".edit-group")
            .classList.remove("hidden");

          document
            .getElementById("input-send-to-log-date")
            .closest(".edit-group")
            .classList.remove("hidden");

          dropdownNoteBad.classList.add("hidden");
          dropdownNoteGood.classList.add("hidden");
          inputEngineerNote.classList.remove("hidden");
        }
      });
    });

    // HANDLE DROPDOWN BAD ITEM
    dropdownBadNoteItems.forEach((bad) => {
      bad.addEventListener("click", () => {
        const selectedText = bad.textContent;
        const btn = bad.closest(".dropdown").querySelector("a.btn");
        btn.textContent = selectedText;
      });
    });

    // HANDLE DROPDOWN GOOD ITEM
    dropdownGoodNoteItems.forEach((good) => {
      good.addEventListener("click", () => {
        const selectedText = good.textContent;
        const btn = good.closest(".dropdown").querySelector("a.btn");
        btn.textContent = selectedText;
      });
    });
  } catch (error) {
    // Handle error here if needed
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// Function to Fetch Detail Good Part from API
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

    const editContentLeft = document.querySelector(
      "body form.detail-container .detail-content .edit-content-left"
    );
    const editContentRight = document.querySelector(
      "body form.detail-container .detail-content .edit-content-right"
    );

    const qcUser = await fetchQCUser();

    // Contain of Edit Content Left
    editContentLeft.innerHTML = `
        <div class="edit-group">
            <label for="status-product" id="detail-label">Status</label>
            <div class="dropdown status">
              <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3 disabled" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                Good Part
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item part" href="#" data-value="bad">Bad Part</a></li>
                <li><a class="dropdown-item part" href="#" data-value="good">Good Part</a></li>
                <li><a class="dropdown-item part" href="#" data-value="unrepair">Unrepair Part</a></li>
                <li><a class="dropdown-item part" href="#" data-value="return">Return Part</a></li>
              </ul>
            </div>
        </div>
        <div class="edit-group">
            <label for="no-receipt-product" id="detail-label">No Receipt</label>
            <input type="text" placeholder="No Receipt" class="edit-detail-controller" id="input-no-receipt" value="${data.no_receipt}" disabled>
        </div>
        <div class="edit-group">
            <label for="no-ro-product" id="detail-label">No RO</label>
            <input type="text" placeholder="No RO" class="edit-detail-controller" id="input-no-ro" value="${data.no_ro}">
        </div>
        <div class="edit-group">
            <label for="pn-before-product" id="detail-label">Part Number Before</label>
            <input type="text" placeholder="Part Number Before" class="edit-detail-controller" id="input-pn-before" value="${data.part_number_before}" disabled>
        </div>
        <div class="edit-group">
            <label for="pn-actual-product" id="detail-label">Part Number Actual</label>
            <input type="text" placeholder="Part Number Before" class="edit-detail-controller" id="input-pn-actual" value="${data.part_number_actual}" disabled>
        </div>
        <div class="edit-group">
            <label for="sn-product" id="detail-label">Serial Number</label>
            <input type="text" placeholder="Serial Number" class="edit-detail-controller" id="input-sn" value="${data.serial_number}" disabled>
        </div>
        <div class="edit-group">
            <label for="machine-type-product" id="detail-label">Machine Type</label>
            <input type="text" placeholder="Machine Type" class="edit-detail-controller" id="input-machine-type" value="${data.machine_type}" disabled>
        </div>
        <div class="edit-group">
            <label for="wsid-product" id="detail-label">WSID</label>
            <input type="text" placeholder="WSID" class="edit-detail-controller" id="input-wsid" value="${data.wsid}" disabled>
        </div>
        <div class="edit-group">
            <label for="unit-name-product" id="detail-label">Unit Name</label>
            <input type="text" placeholder="Unit Name" class="edit-detail-controller" id="input-unit-name" value="${data.unit_name}" disabled>
        </div>
        <div class="edit-group">
            <label for="customer-product" id="detail-label">Customer</label>
            <input type="text" placeholder="Customer" class="edit-detail-controller" id="input-customer" value="${data.customer}" disabled>
        </div>
        `;

    // Contain of Edit Content Right
    editContentRight.innerHTML = `
          <div class="edit-group">
            <label for="worked-date-product" id="detail-label">Worked Date</label>
            <input type="date" placeholder="12/08/2025" class="edit-detail-controller" id="input-worked-date" value="${formatDateForInput(
              data.work_date
            )}" disabled>
          </div>
          <div class="edit-group">
            <label for="send-to-log-date-product" id="detail-label">Send to Logistic Date</label>
            <input type="date" placeholder="12/08/2025" class="edit-detail-controller" id="input-send-to-log-date" value="${formatDateForInput(
              data.send_to_log_date
            )}" disabled>
          </div>
          <div class="edit-group">
            <label for="received-date-product" id="detail-label">Received Date</label>
            <input type="date" placeholder="12/08/2025" class="edit-detail-controller" id="input-received-date" value="${formatDateForInput(
              data.received_date
            )}">
          </div>
          <div class="edit-group">
            <label for="ce-name-product" id="detail-label">CE Name</label>
            <input type="text" placeholder="CE Name" class="edit-detail-controller" id="input-ce-name" value="${
              data.ce_name
            }">
          </div>
          <div class="edit-group">
            <label for="engineer-name-product" id="detail-label">Engineer Name</label>
            <div class="dropdown engineer">
              <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                ${data.engineer_name}
              </a>
              <ul class="dropdown-menu">
                ${qcUser
                  .map(
                    (qc) => `
                  <li><a class="dropdown-item eng" href="#">${qc}</a></li>
                `
                  )
                  .join("")}
              </ul>
            </div>
          </div>
          <div class="edit-group">
            <label for="remarks-product" id="detail-label">Remarks</label>
            <input type="text" placeholder="Remarks" class="edit-detail-controller" id="input-remarks" value="${
              data.remarks
            }">
          </div>
          <div class="edit-group">
            <label for="remarks-product" id="detail-label">Unit Price</label>
            <div class="input-group">
              <span class="input-group-text">Rp</span>
              <input type="text" class="form-control" aria-label="Amount (to the nearest rupiah)" id="input-unit-price" value="${
                data.unit_price
              }">
            </div>
          </div>
          <div class="edit-group">
            <label for="engineer-note-product" id="detail-label">Engineer Notes</label>
            <div class="dropdown note-bad hidden">
              <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                ${data.status}
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item bad-note" href="#" data-value="bad1">In Progress</a></li>
                <li><a class="dropdown-item bad-note" href="#" data-value="bad2">Hold</a></li>
                <li><a class="dropdown-item bad-note" href="#" data-value="bad3">Cancel</a></li>
              </ul>
              </div>
              <div class="dropdown note-good">
                <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3 disabled" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  ${data.status}
                </a>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item good-note" href="#" data-value="good1">B1</a></li>
                  <li><a class="dropdown-item good-note" href="#" data-value="good2">B2</a></li>
                  <li><a class="dropdown-item good-note" href="#" data-value="good3">Cassette</a></li>
                </ul>
              </div>
              <input type="text" placeholder="Engineer Notes" class="edit-detail-controller hidden" id="input-engineer-notes" value="${
                data.status
              }">
            </div>
        `;

    statusNow = "bad";
    const dropdownEngineerItem =
      document.querySelectorAll(".dropdown-item.eng");

    // HANDLE DROPDOWN ENGINEER NAME
    dropdownEngineerItem.forEach((item) => {
      item.addEventListener("click", () => {
        const selectedTextContent = item.textContent;

        const btn = item.closest(".dropdown").querySelector("a.btn");
        btn.textContent = selectedTextContent;
      });
    });
  } catch (error) {
    // Handle error here if needed
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// Function to Fetch Detail Return Part from API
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

    const editContentLeft = document.querySelector(
      "body form.detail-container .detail-content .edit-content-left"
    );
    const editContentRight = document.querySelector(
      "body form.detail-container .detail-content .edit-content-right"
    );

    const qcUser = await fetchQCUser();

    // Contain of Edit Content Left
    editContentLeft.innerHTML = `
        <div class="edit-group">
            <label for="status-product" id="detail-label">Status</label>
            <div class="dropdown status">
              <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3 disabled" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                Return Part
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item part" href="#" data-value="bad">Bad Part</a></li>
                <li><a class="dropdown-item part" href="#" data-value="good">Good Part</a></li>
                <li><a class="dropdown-item part" href="#" data-value="unrepair">Unrepair Part</a></li>
                <li><a class="dropdown-item part" href="#" data-value="return">Return Part</a></li>
              </ul>
            </div>
        </div>
        <div class="edit-group">
            <label for="no-receipt-product" id="detail-label">No Receipt</label>
            <input type="text" placeholder="No Receipt" class="edit-detail-controller" id="input-no-receipt" value="${data.no_receipt}" disabled>
        </div>
        <div class="edit-group">
            <label for="no-ro-product" id="detail-label">No RO</label>
            <input type="text" placeholder="No RO" class="edit-detail-controller" id="input-no-ro" value="${data.no_ro}">
        </div>
        <div class="edit-group">
            <label for="pn-before-product" id="detail-label">Part Number Before</label>
            <input type="text" placeholder="Part Number Before" class="edit-detail-controller" id="input-pn-before" value="${data.part_number_before}" disabled>
        </div>
        <div class="edit-group">
            <label for="pn-actual-product" id="detail-label">Part Number Actual</label>
            <input type="text" placeholder="Part Number Before" class="edit-detail-controller" id="input-pn-actual" value="${data.part_number_actual}" disabled>
        </div>
        <div class="edit-group">
            <label for="sn-product" id="detail-label">Serial Number</label>
            <input type="text" placeholder="Serial Number" class="edit-detail-controller" id="input-sn" value="${data.serial_number}" disabled>
        </div>
        <div class="edit-group">
            <label for="machine-type-product" id="detail-label">Machine Type</label>
            <input type="text" placeholder="Machine Type" class="edit-detail-controller" id="input-machine-type" value="${data.machine_type}" disabled>
        </div>
        <div class="edit-group">
            <label for="wsid-product" id="detail-label">WSID</label>
            <input type="text" placeholder="WSID" class="edit-detail-controller" id="input-wsid" value="${data.wsid}" disabled>
        </div>
        <div class="edit-group">
            <label for="unit-name-product" id="detail-label">Unit Name</label>
            <input type="text" placeholder="Unit Name" class="edit-detail-controller" id="input-unit-name" value="${data.unit_name}" disabled>
        </div>
        <div class="edit-group">
            <label for="customer-product" id="detail-label">Customer</label>
            <input type="text" placeholder="Customer" class="edit-detail-controller" id="input-customer" value="${data.customer}" disabled>
        </div>
        `;

    // Contain of Edit Content Right
    editContentRight.innerHTML = `
          <div class="edit-group">
            <label for="worked-date-product" id="detail-label">Worked Date</label>
            <input type="date" placeholder="12/08/2025" class="edit-detail-controller" id="input-worked-date" value="${formatDateForInput(
              data.work_date
            )}" disabled>
          </div>
          <div class="edit-group">
            <label for="send-to-log-date-product" id="detail-label">Send to Logistic Date</label>
            <input type="date" placeholder="12/08/2025" class="edit-detail-controller" id="input-send-to-log-date" value="${formatDateForInput(
              data.send_to_log_date
            )}" disabled>
          </div>
          <div class="edit-group">
            <label for="received-date-product" id="detail-label">Received Date</label>
            <input type="date" placeholder="12/08/2025" class="edit-detail-controller" id="input-received-date" value="${formatDateForInput(
              data.received_date
            )}">
          </div>
          <div class="edit-group">
            <label for="ce-name-product" id="detail-label">CE Name</label>
            <input type="text" placeholder="CE Name" class="edit-detail-controller" id="input-ce-name" value="${
              data.ce_name
            }">
          </div>
          <div class="edit-group">
            <label for="engineer-name-product" id="detail-label">Engineer Name</label>
            <div class="dropdown engineer">
              <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                ${data.engineer_name}
              </a>
              <ul class="dropdown-menu">
                ${qcUser
                  .map(
                    (qc) => `
                  <li><a class="dropdown-item eng" href="#">${qc}</a></li>
                `
                  )
                  .join("")}
              </ul>
            </div>
          </div>
          <div class="edit-group">
            <label for="remarks-product" id="detail-label">Remarks</label>
            <input type="text" placeholder="Remarks" class="edit-detail-controller" id="input-remarks" value="${
              data.remarks
            }">
          </div>
          <div class="edit-group">
            <label for="remarks-product" id="detail-label">Unit Price</label>
            <div class="input-group">
              <span class="input-group-text">Rp</span>
              <input type="text" class="form-control" aria-label="Amount (to the nearest rupiah)" id="input-unit-price" value="${
                data.unit_price
              }">
            </div>
          </div>
          <div class="edit-group">
            <label for="engineer-note-product" id="detail-label">Engineer Notes</label>
            <div class="dropdown note-bad hidden">
              <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                ${data.status}
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item bad-note" href="#" data-value="bad1">In Progress</a></li>
                <li><a class="dropdown-item bad-note" href="#" data-value="bad2">Hold</a></li>
                <li><a class="dropdown-item bad-note" href="#" data-value="bad3">Cancel</a></li>
              </ul>
              </div>
              <div class="dropdown note-good hidden">
                <a class="btn btn-secondary dropdown-toggle dropdown-fixed-width d-flex justify-content-between align-items-center text-start ps-3 disabled" id="btnPart" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  ${data.status}
                </a>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item good-note" href="#" data-value="good1">B1</a></li>
                  <li><a class="dropdown-item good-note" href="#" data-value="good2">B2</a></li>
                  <li><a class="dropdown-item good-note" href="#" data-value="good3">Cassette</a></li>
                </ul>
              </div>
              <input type="text" placeholder="Engineer Notes" class="edit-detail-controller" id="input-engineer-notes" value="${
                data.status
              }" disabled>
            </div>
        `;

    statusNow = "bad";
    const dropdownEngineerItem =
      document.querySelectorAll(".dropdown-item.eng");

    // HANDLE DROPDOWN ENGINEER NAME
    dropdownEngineerItem.forEach((item) => {
      item.addEventListener("click", () => {
        const selectedTextContent = item.textContent;

        const btn = item.closest(".dropdown").querySelector("a.btn");
        btn.textContent = selectedTextContent;
      });
    });
  } catch (error) {
    // Handle error here if needed
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

// Function to Update Bad Data to API
async function updateBadData(noRO, updatedData, previousPage) {
  try {
    const response = await fetch(`http://localhost:40800/badpart/${noRO}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(updatedData),
    });

    const responseData = await response.json();
    if (!response.ok || responseData.failed) {
      alert(`Error: ${responseData.message || "Failed to update product"}`);
      // Non-blocking notification
      const errorDiv = document.createElement("div");
      errorDiv.style.position = "fixed";
      errorDiv.style.bottom = "20px";
      errorDiv.style.right = "20px";
      errorDiv.style.padding = "10px 20px";
      errorDiv.style.background = "red";
      errorDiv.style.color = "#fff";
      errorDiv.textContent = responseData.message || "Failed to update product";
      document.body.appendChild(errorDiv);
      setTimeout(() => document.body.removeChild(errorDiv), 3000);
      return;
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
      localStorage.setItem("selectedPage", previousPage);
      localStorage.removeItem("prevPage");

      window.location.replace("/section/home.html");
    }, 3000);
  } catch (error) {
    console.error("Error updating badpart:", error);
    const errorDiv = document.createElement("div");
    errorDiv.style.position = "fixed";
    errorDiv.style.bottom = "20px";
    errorDiv.style.right = "20px";
    errorDiv.style.padding = "10px 20px";
    errorDiv.style.background = "red";
    errorDiv.style.color = "#fff";
    errorDiv.textContent = "Failed to update product. Please try again later.";
    document.body.appendChild(errorDiv);
    setTimeout(() => document.body.removeChild(errorDiv), 3000);
  }
}

// Function to Move Data From Tables
async function moveDataTo(noRO, prevTable, destinyTable, data, statusNow) {
  try {
    const response = await fetch(`http://localhost:40800/${prevTable}part`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body:
        prevTable === "bad"
          ? JSON.stringify({
              destination: destinyTable,
              no_ro: noRO,
              data: data,
              user: user,
            })
          : JSON.stringify({
              no_receipt: noRO,
              data: data,
              user: user,
            }),
    });

    const responseData = await response.json();
    if (!response.ok || responseData.failed) {
      alert(`Error: ${responseData.message || "Failed to move product"}`);
      // Non-blocking notification
      const errorDiv = document.createElement("div");
      errorDiv.style.position = "fixed";
      errorDiv.style.bottom = "20px";
      errorDiv.style.right = "20px";
      errorDiv.style.padding = "10px 20px";
      errorDiv.style.background = "red";
      errorDiv.style.color = "#fff";
      errorDiv.textContent = responseData.message || "Failed to move product";
      document.body.appendChild(errorDiv);
      setTimeout(() => document.body.removeChild(errorDiv), 3000);
      return;
    }

    const successDiv = document.createElement("div");
    successDiv.style.position = "fixed";
    successDiv.style.bottom = "20px";
    successDiv.style.right = "20px";
    successDiv.style.padding = "10px 20px";
    successDiv.style.background = "green";
    successDiv.style.color = "#fff";
    successDiv.textContent = `Data moved successfully`;
    document.body.appendChild(successDiv);
    setTimeout(() => {
      document.body.removeChild(successDiv);
      localStorage.setItem("selectedPage", statusNow);
      localStorage.removeItem("prevPage");

      window.location.replace("/section/home.html");
    }, 3000);
  } catch (error) {
    console.error("Error to move data: ", error);
    const errorDiv = document.createElement("div");
    errorDiv.style.position = "fixed";
    errorDiv.style.bottom = "20px";
    errorDiv.style.right = "20px";
    errorDiv.style.padding = "10px 20px";
    errorDiv.style.background = "red";
    errorDiv.style.color = "#fff";
    errorDiv.textContent = "Failed to move product. Please try again later.";
    document.body.appendChild(errorDiv);
    setTimeout(() => document.body.removeChild(errorDiv), 3000);
  }
}

// WHEN CONTENT LOADED
window.addEventListener("DOMContentLoaded", function () {
  if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
    return;
  }

  // PARAMETER NEEDS IN LINK
  const params = new URLSearchParams(window.location.search);
  const noRO = params.get("noro");

  getProfile();

  const previousPage = localStorage.getItem("prevPage");

  const cancelButton = document.getElementById("cancel-button");
  const finishButton = document.getElementById("finish-button");

  if (previousPage === "bad") {
    statusNow = "bad";
    fetchBadPart(noRO);
  } else if (previousPage === "good") {
    statusNow = "good";
    fetchGoodPart(noRO);
    finishButton.textContent = "Add to Product Bad 🔴";
  } else if (previousPage === "return") {
    statusNow = "return";
    fetchReturnPart(noRO);
    finishButton.textContent = "Add to Product Bad 🔴";
  }

  cancelButton.addEventListener("click", () => {
    localStorage.setItem("selectedPage", previousPage);
    localStorage.removeItem("prevPage");

    window.location.href = "../section/home.html";
  });

  finishButton.addEventListener("click", async (e) => {
    e.preventDefault();
    const noReceipt = document.getElementById("input-no-receipt").value;
    const noRo = document.getElementById("input-no-ro").value;
    const pnActual = document.getElementById("input-pn-actual").value;
    const pnBefore = document.getElementById("input-pn-before").value;
    const sn = document.getElementById("input-sn").value;
    const machineType = document.getElementById("input-machine-type").value;
    const wsid = document.getElementById("input-wsid").value;
    const unitName = document.getElementById("input-unit-name").value;
    const customer = document.getElementById("input-customer").value;
    const receivedDate = document.getElementById("input-received-date").value;
    const workedDate = document.getElementById("input-worked-date").value;
    const stlDate = document.getElementById("input-send-to-log-date").value;
    const ceName = document.getElementById("input-ce-name").value;
    const engineerName = document
      .querySelector(".dropdown.engineer a.btn")
      .textContent.trim();
    const remarks = document.getElementById("input-remarks").value;
    const unitPrice = document.getElementById("input-unit-price").value;
    const badNote =
      document.querySelector(".dropdown.note-bad a.btn").textContent.trim() ||
      null;
    const goodNote =
      document.querySelector(".dropdown.note-good a.btn").textContent.trim() ||
      null;
    const elseNote =
      document.getElementById("input-engineer-notes").value || null;

    if (previousPage == statusNow) {
      // try update in same table
      if (previousPage === "bad") {
        const updatedData = {
          part_number_actual: pnActual,
          part_number_before: pnBefore,
          serial_number: sn,
          unit_name: unitName,
          machine_type: machineType,
          status: badNote,
          customer: customer,
          received_date: receivedDate,
          wsid: wsid,
          ce_name: ceName,
          engineer_name: engineerName,
          remarks: remarks,
          unit_price: unitPrice,
          user: user,
        };

        await updateBadData(noRO, updatedData, previousPage);
      }
    } else if (previousPage != statusNow) {
      // prevPage as table before
      // statusNow as table destination
      if (previousPage === "bad") {
        if (statusNow === "good") {
          const updateData = {
            no_receipt: noReceipt,
            no_ro: noRO,
            part_number_actual: pnActual,
            part_number_before: pnBefore,
            serial_number: sn,
            unit_name: unitName,
            machine_type: machineType,
            status: goodNote,
            customer: customer,
            received_date: receivedDate,
            work_date: workedDate,
            send_to_log_date: stlDate,
            wsid: wsid,
            ce_name: ceName,
            engineer_name: engineerName,
            remarks: remarks,
            unit_price: unitPrice,
          };

          await moveDataTo(
            noRO,
            previousPage,
            statusNow,
            updateData,
            statusNow
          );
        } else if (statusNow === "unrepair" || statusNow === "return") {
          const updateData = {
            no_receipt: noReceipt,
            no_ro: noRO,
            part_number_actual: pnActual,
            part_number_before: pnBefore,
            serial_number: sn,
            unit_name: unitName,
            machine_type: machineType,
            status: elseNote,
            customer: customer,
            received_date: receivedDate,
            work_date: workedDate,
            send_to_log_date: stlDate,
            wsid: wsid,
            ce_name: ceName,
            engineer_name: engineerName,
            remarks: remarks,
            unit_price: unitPrice,
          };

          await moveDataTo(
            noRO,
            previousPage,
            statusNow,
            updateData,
            statusNow
          );
        }
      } else if (previousPage === "good") {
        const updateData = {
          no_ro: noRo,
          part_number_actual: pnActual,
          part_number_before: pnBefore,
          serial_number: sn,
          unit_name: unitName,
          machine_type: machineType,
          customer: customer,
          received_date: receivedDate,
          wsid: wsid,
          ce_name: ceName,
          engineer_name: engineerName,
          remarks: remarks,
          unit_price: unitPrice,
        };

        await moveDataTo(noReceipt, previousPage, "bad", updateData, statusNow);
      } else if (previousPage === "return") {
        const updateData = {
          no_ro: noRo,
          part_number_actual: pnActual,
          part_number_before: pnBefore,
          serial_number: sn,
          unit_name: unitName,
          machine_type: machineType,
          customer: customer,
          received_date: receivedDate,
          wsid: wsid,
          ce_name: ceName,
          engineer_name: engineerName,
          remarks: remarks,
          unit_price: unitPrice,
        };

        await moveDataTo(noReceipt, previousPage, "bad", updateData, statusNow);
      }
    }
  });
});
