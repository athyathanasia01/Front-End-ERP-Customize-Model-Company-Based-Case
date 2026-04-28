import { formatCurrency } from "../helper/formatHelper.js";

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
    const month = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const daily_target = JSON.parse(data.daily_target);

    // RENDER PAGE
    const detailContainer = document.querySelector("main .detail-container");
    detailContainer.insertAdjacentHTML(
      "afterbegin",
      `
          <div class="detail-content" id="${data.qc_id}">
                <span class="title">Leader Name</span>
                <span>: ${qcName}</span>
            </div>
            <div class="detail-content" id="${data.deadline}">
                <span class="title">Deadline</span>
                <span>: ${data.deadline}</span>
            </div>
            <div class="detail-content" id="target-revenue">
                <span class="title">Target Revenue</span>
                <span>: ${formatCurrency(data.target_revenue)}</span>
            </div>

            <hr>

            <span class="title">Daily Plan Revenue</span>

            <table>
                <thead>
                    <tr>
                        <th>Month</th>
                        <th>Daily Target</th>
                    </tr>
                </thead>
                <tbody>
                    ${month
                      .map(
                        (mth, index) =>
                          `
                            <tr>
                                <td>${mth}</td>
                                <td>${formatCurrency(daily_target[index])}</td>
                            </tr>
                        `
                      )
                      .join("")}
                </tbody>
            </table>  
        `
    );
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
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

  document
    .querySelector(".button-container #back-button")
    .addEventListener("click", () => {
      window.location.href = "../section/targetting.html";
    });
});
