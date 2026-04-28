async function addNewCenter(city, responsible) {
  try {
    const response = await fetch("http://localhost:40800/rc", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        city,
        responsible,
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
    console.error("Error to fetch data: ", error);
    alert(error.message);
  } finally {
    console.log("Redirecting now...");
    window.location.href = "../section/report.html";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
    return;
  }

  const cancelButton = document.querySelector(
    ".detail-container .button-container button#cancel-button"
  );
  const finishButton = document.querySelector(
    ".detail-container .button-container button#finish-button"
  );

  // HANDLE CANCEL BUTTON
  cancelButton.addEventListener("click", () => {
    window.location.href = "../section/report.html";
  });

  // HANDLE FINISH BUTTON
  finishButton.addEventListener("click", async () => {
    const city = document.querySelector(
      ".detail-container .detail-edit-content .city input#input-city"
    ).value;
    const email = document.querySelector(
      ".detail-container .detail-edit-content .email input#input-email"
    ).value;
    const password = document.querySelector(
      ".detail-container .detail-edit-content .password input#input-password"
    ).value;
    const username = document.querySelector(
      ".detail-container .detail-edit-content .username input#input-username"
    ).value;

    const responsible = { email, password, username };
    await addNewCenter(city, responsible);
  });
});
