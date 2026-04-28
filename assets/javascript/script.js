const form = document.querySelector("form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberMeCheckbox = document.getElementById("remember-me");
localStorage.setItem("selectedPage", "bad");

async function getProfile(token) {
  try {
    const response = await fetch("http://localhost:40800/profile", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message);
    }

    profile = responseData.profile;
    return profile.role;
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  // HANDLE LOGIN BUTTON
  const savedEmail = localStorage.getItem("email");
  const savedPassword = localStorage.getItem("password");

  if (savedEmail && savedPassword) {
    emailInput.value = savedEmail;
    passwordInput.value = savedPassword;
    rememberMeCheckbox.checked = true;
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const emailusername = emailInput.value;
  const password = passwordInput.value;

  try {
    const response = await fetch("http://localhost:40800/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ emailusername, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    const token = data.token;
    const role = await getProfile(token);
    console.log(role);

    localStorage.setItem("token", token);

    if (rememberMeCheckbox.checked) {
      localStorage.setItem("email", email);
      localStorage.setItem("password", password);
    } else {
      localStorage.removeItem("email");
      localStorage.removeItem("password");
    }

    emailInput.value = "";
    passwordInput.value = "";
    rememberMeCheckbox.checked = false;

    if (role === "CEO") {
      window.location.href = "./section/report.html";
    } else {
      window.location.href = "./section/home.html";
    }
  } catch (error) {
    console.error("Error during login:", error);
    alert(error.message);

    emailInput.value = "";
    passwordInput.value = "";
    rememberMeCheckbox.checked = false;
  }
});
