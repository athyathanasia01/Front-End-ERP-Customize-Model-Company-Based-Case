async function getProfile() {
  if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
    return;
  }

  try {
    const response = await fetch(`http://localhost:40800/profile`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`HTTP ${response.status} - ${errText}`);
    }

    const responseData = await response.json();

    const profileName = document.querySelector(
      ".jumbotron-right  .dropdown-profile button"
    );
    if (profileName) {
      profileName.textContent = responseData.profile.username;
    }

    role = responseData.profile.role?.trim().toLowerCase();
    representative = responseData.profile.representative_role;

    const masterDataDrawerButton = document.querySelector(
      ".navigationDrawer ul.drawer-menu-top li.masterdata-drawer"
    );
    const leaderboardDrawerButton = document.querySelector(
      ".navigationDrawer ul.drawer-menu-top li.leaderboard-drawer"
    );
    const targettingDrawerButton = document.querySelector(
      ".navigationDrawer ul.drawer-menu-top li.targetting-drawer"
    );
    const reportDrawerButton = document.querySelector(
      ".navigationDrawer ul.drawer-menu-top li.report-drawer"
    );

    masterDataDrawerButton.classList.add("hidden");
    leaderboardDrawerButton.classList.add("hidden");
    targettingDrawerButton.classList.add("hidden");
    reportDrawerButton.classList.remove("hidden");

    function setVisibility(el, show) {
      el.classList.toggle("hidden", !show);
    }

    if (role === "ceo") {
      setVisibility(masterDataDrawerButton, false);
      setVisibility(leaderboardDrawerButton, false);
      setVisibility(targettingDrawerButton, false);
      setVisibility(reportDrawerButton, true);
    } else if (
      role === "supervisor" ||
      role === "planner" ||
      (role === "qc" && representative === true)
    ) {
      setVisibility(masterDataDrawerButton, true);
      setVisibility(leaderboardDrawerButton, true);
      setVisibility(targettingDrawerButton, true);
      setVisibility(reportDrawerButton, true);
    } else {
      // responsible / lainnya
      setVisibility(masterDataDrawerButton, true);
      setVisibility(leaderboardDrawerButton, true);
      setVisibility(targettingDrawerButton, false);
      setVisibility(reportDrawerButton, true);
    }
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  await getProfile();

  // HANDLE DRAWER OPEN-CLOSE
  const drawerButton = document.getElementById("openDrawer");
  const drawerPane = document.getElementById("navDrawer");
  const drawerOverlay = document.getElementById("drawerOverlay");

  drawerButton.addEventListener("click", () => {
    drawerPane.classList.add("open");
    drawerOverlay.classList.add("active");
  });

  drawerOverlay.addEventListener("click", () => {
    drawerPane.classList.remove("open");
    drawerOverlay.classList.remove("active");
  });

  // HANDLE TOP NAV DROPDOWN
  const masterDataButton = document.querySelector(".masterdata-drawer");
  const masterDataIconCur = masterDataButton.querySelector("img.cur");
  const masterDataIconHover = masterDataButton.querySelector("img.hover");
  masterDataButton.addEventListener("mouseover", () => {
    masterDataIconCur.classList.add("hidden");
    masterDataIconHover.classList.remove("hidden");
  });
  masterDataButton.addEventListener("mouseout", () => {
    masterDataIconCur.classList.remove("hidden");
    masterDataIconHover.classList.add("hidden");
  });

  const leaderboardButton = document.querySelector(".leaderboard-drawer");
  const leaderboardIconCur = leaderboardButton.querySelector("img.cur");
  const leaderboardIconHover = leaderboardButton.querySelector("img.hover");
  leaderboardButton.addEventListener("mouseover", () => {
    leaderboardIconCur.classList.add("hidden");
    leaderboardIconHover.classList.remove("hidden");
  });
  leaderboardButton.addEventListener("mouseout", () => {
    leaderboardIconCur.classList.remove("hidden");
    leaderboardIconHover.classList.add("hidden");
  });

  const targettingButton = document.querySelector(".targetting-drawer");
  const targettingIconCur = targettingButton.querySelector("img.cur");
  const targettingIconHover = targettingButton.querySelector("img.hover");
  targettingButton.addEventListener("mouseover", () => {
    targettingIconCur.classList.add("hidden");
    targettingIconHover.classList.remove("hidden");
  });
  targettingButton.addEventListener("mouseout", () => {
    targettingIconCur.classList.remove("hidden");
    targettingIconHover.classList.add("hidden");
  });

  const reportButton = document.querySelector(".report-drawer");
  const reportIconCur = reportButton.querySelector("img.cur");
  const reportIconHover = reportButton.querySelector("img.hover");
  reportButton.addEventListener("mouseover", () => {
    reportIconCur.classList.add("hidden");
    reportIconHover.classList.remove("hidden");
  });
  reportButton.addEventListener("mouseout", () => {
    reportIconCur.classList.remove("hidden");
    reportIconHover.classList.add("hidden");
  });

  // HANDLE LOGOUT
  const logoutButton = document.querySelector(".logout-drawer");
  const logoutIcon = logoutButton.querySelector("img");
  logoutButton.addEventListener("mouseover", () => {
    logoutIcon.src = "../assets/images/ic_logout_hover.png";
  });
  logoutButton.addEventListener("mouseout", () => {
    logoutIcon.src = "../assets/images/ic_logout_non_active.png";
  });

  logoutButton.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("password");
    window.location.href = "../index.html";
  });
});

setTimeout(() => {
  location.reload();
}, 900000);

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
