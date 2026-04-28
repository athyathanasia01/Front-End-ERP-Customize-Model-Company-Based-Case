async function getLocationCity() {
  try {
    const response = await fetch(`http://localhost:40800/rc`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const responseData = await response.json();
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`HTTP ${response.status} - ${errText}`);
    }

    const city = responseData.location_city;
    const centerJumbotronTitle = document.querySelector(".jumbotron-center h2");
    const centerJumbotronSpan = document.querySelector(
      ".jumbotron-center span"
    );

    if (city !== null) {
      centerJumbotronTitle.textContent = `Welcome to Repair Center ${city.trim()}`;
    } else {
      centerJumbotronTitle.textContent = `Welcome to Athanasia Corp Dashboard`;
      centerJumbotronSpan.classList.add("hidden");
    }
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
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

document.addEventListener("DOMContentLoaded", async function () {
  const profile = await getProfile();
  const role = profile?.role || "qc";

  if (role !== "CEO") {
    await getLocationCity();
  } else {
    const centerJumbotronTitle = document.querySelector(".jumbotron-center h2");
    centerJumbotronTitle.textContent = "Welcome to Hitachi Dashboard";
  }
});
