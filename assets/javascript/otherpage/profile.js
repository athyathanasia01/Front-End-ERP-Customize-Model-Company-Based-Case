import {
  formatDate,
  twoInitialsFromFirstTwoWords,
  capitalizaAll,
  capitalizeFirst,
} from "../helper/formatHelper.js";

let profile;
localStorage.setItem("selectedPage", "bad");

async function getProfile() {
  if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
    return;
  }

  try {
    const response = await fetch("http://localhost:40800/profile", {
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

    profile = responseData.profile;

    // ELEMENT PROFILE USER
    const innerRect = document.querySelector(
      ".profile-user .circle .inner-rect"
    );
    const username = document.querySelector(
      ".profile-user .user-data span.username"
    );
    const email = document.querySelector(".profile-user .user-data span.email");
    const footerNote = document.querySelector(".profile-user .footer-note");

    innerRect.textContent = twoInitialsFromFirstTwoWords(profile.username);
    username.textContent = profile.username;
    email.textContent = profile.email;
    if (profile.representative_role) {
      if (profile.role === "qc") {
        footerNote.textContent = `You are currently a representative as ${capitalizaAll(
          profile.role
        )} role`;
      } else {
        footerNote.textContent = `You are currently a representative as ${capitalizeFirst(
          profile.role
        )} role`;
      }
    } else {
      if (profile.role === "qc") {
        footerNote.textContent = `You are currently not a representative as ${capitalizaAll(
          profile.role
        )} role`;
      } else {
        footerNote.textContent = `You are currently not a representative as ${capitalizeFirst(
          profile.role
        )} role`;
      }
    }

    const roleChooser = document.querySelector(
      ".control-content.add-member-content .add-member-control-role"
    );
    const tableHeadRole = document.querySelector(
      ".table.member-control thead tr th:nth-child(4)"
    );

    if (profile.role === "responsible") {
      roleChooser.classList.remove("hidden");
      tableHeadRole.classList.remove("hidden");
    } else {
      roleChooser.classList.add("hidden");
      tableHeadRole.classList.add("hidden");
    }

    const editEmail = document.querySelector(
      ".edit-profile-content .edit-profile-form .edit-user-email"
    );
    const editUsername = document.querySelector(
      ".edit-profile-content .edit-profile-form .edit-user-username"
    );

    editEmail.value = profile.email;
    editUsername.value = profile.username;

    if (
      profile.role === "responsible" ||
      (profile.role === "admin" && profile.representative_role)
    ) {
      const editExcelButton = document.querySelector(
        ".control-nav-user .nav-user.edit-excel-link"
      );

      editExcelButton.classList.remove("hidden");
    }

    if (!profile.representative_role || profile.role === "CEO") {
      const editProfileBtn = document.querySelector(
        ".control-nav-user .nav-user.edit-profile"
      );
      const memberControlBtn = document.querySelector(
        ".control-nav-user .nav-user.member-control"
      );

      editProfileBtn.classList.add("hidden");
      memberControlBtn.classList.add("hidden");
    }
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function getAllMembers() {
  try {
    const response = await fetch(`http://localhost:40800/members`, {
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

    const listMembers = responseData.data;

    // TABLE MEMBERS
    const tBodyMembers = document.querySelector(
      ".member-control-content table tbody"
    );
    tBodyMembers.innerHTML = listMembers
      .map(
        (member) => `
          <tr>
              <td>${formatDate(member.timestamp)}</td>
              <td>${member.username}</td>
              <td>${member.email}</td>
              <td class="${profile.role === "responsible" ? "" : "hidden"}">
                ${member.role}
              </td>
              <td>
                <button class="btn-set-active-member" data-id="${
                  member.user_id
                }" style="font-weight: bold;">
                  <div class="circle-mini ${
                    member.active ? "inactive" : "active"
                  }">
                    <div class="inner-rect-mini"></div>
                  </div>
                  <span>${member.active ? "Set Inactive" : "Set Active"}</span>
                </button>
                <button class="btn-edit-password-member" data-id="${
                  member.user_id
                }" data-email="${member.email}" data-username="${
          member.username
        }">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12.8536 0.146447C12.6583 -0.0488155 12.3417 -0.0488155 12.1465 0.146447L10.5 1.7929L14.2071 5.50001L15.8536 3.85355C16.0488 3.65829 16.0488 3.34171 15.8536 3.14645L12.8536 0.146447Z" fill="#ffffffff"/>
                      <path d="M13.5 6.20711L9.7929 2.50001L3.29291 9H3.5C3.77614 9 4 9.22386 4 9.5V10H4.5C4.77614 10 5 10.2239 5 10.5V11H5.5C5.77614 11 6 11.2239 6 11.5V12H6.5C6.77614 12 7 12.2239 7 12.5V12.7071L13.5 6.20711Z" fill="#ffffffff"/>
                      <path d="M6.03166 13.6755C6.01119 13.6209 6 13.5617 6 13.5V13H5.5C5.22386 13 5 12.7761 5 12.5V12H4.5C4.22386 12 4 11.7761 4 11.5V11H3.5C3.22386 11 3 10.7761 3 10.5V10H2.5C2.43827 10 2.37915 9.98881 2.32455 9.96835L2.14646 10.1464C2.09858 10.1943 2.06092 10.2514 2.03578 10.3143L0.0357762 15.3143C-0.0385071 15.5 0.00502989 15.7121 0.146461 15.8536C0.287892 15.995 0.500001 16.0385 0.68571 15.9642L5.68571 13.9642C5.74858 13.9391 5.80569 13.9014 5.85357 13.8536L6.03166 13.6755Z" fill="#ffffffff"/>
                  </svg>
                </button>
              </td>
          </tr>
      `
      )
      .join("");
  } catch (error) {
    console.error("Error to fetch data: ", error);
    alert(error.message);
  }
}

async function addMember(
  email,
  username,
  representative,
  password,
  role,
  leader
) {
  try {
    const response = await fetch(`http://localhost:40800/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        email: email,
        password: password,
        username: username,
        role: role,
        representative_role: representative,
        leader: leader,
        id_rc: profile.id_rc,
      }),
    });

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(responseData.message);
    }

    const memberControlContent = document.querySelector(
      ".navigation-user .member-control-content"
    );
    const addMemberContent = document.querySelector(
      ".navigation-user .add-member-content"
    );

    if (responseData.status === "Success") {
      await getAllMembers(profile.user_id);
      addMemberContent.classList.add("hidden");
      memberControlContent.classList.remove("hidden");
    }
  } catch (error) {
    console.error("Error to add data: ", error);
    alert(error.message);
  }
}

async function setActiveMember(user_id) {
  try {
    const response = await fetch(
      `http://localhost:40800/active?user_id=${user_id}`,
      {
        method: "POST",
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

    await getAllMembers(profile.user_id);
  } catch (error) {
    console.error("Error to update data: ", error);
    alert(error.message);
  }
}

async function editProfileMember(
  email,
  username,
  password = null,
  userId,
  page
) {
  try {
    const response = await fetch(
      `http://localhost:40800/user?user_id=${userId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body:
          password == null
            ? JSON.stringify({
                email: email,
                username: username,
              })
            : JSON.stringify({
                email: email,
                username: username,
                password: password,
              }),
      }
    );

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(responseData.message);
    }

    if (page === "profile") {
      await getProfile();
      document.getElementById("input-user-password").value = "";
      document.getElementById("input-user-retype-password").value = "";
    } else {
      await getAllMembers(profile.user_id);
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
    setTimeout(() => document.body.removeChild(successDiv), 3000);
  } catch (error) {
    console.error("Error to update data: ", error);
    alert(error.message);
  }
}

async function getExcelLink() {
  try {
    const response = await fetch("http://localhost:40800/excel", {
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

    const link = document.querySelector(
      ".edit-excel-content .edit-excel-form input.edit-rc-excel"
    );
    link.value = responseData.link;
  } catch (error) {
    console.error("Error to update data: ", error);
    alert(error.message);
  }
}

async function editExcelLink(link) {
  try {
    const response = await fetch("http://localhost:40800/rc", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ link }),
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
    setTimeout(() => document.body.removeChild(successDiv), 3000);
  } catch (error) {
    console.error("Error to update data: ", error);
    alert(error.message);
  }
}

window.addEventListener("DOMContentLoaded", async () => {
  await getProfile();
  if (profile && profile.user_id) {
    await getAllMembers(profile.user_id);
  }

  const controlNavUser = document.querySelector(
    ".bar.navigation-user .control-nav-user"
  );
  const editExcelLinkContent = document.querySelector(
    ".navigation-user .edit-excel-content"
  );
  const editProfileContent = document.querySelector(
    ".navigation-user .edit-profile-content"
  );
  const memberControlContent = document.querySelector(
    ".navigation-user .member-control-content"
  );
  const addMemberContent = document.querySelector(
    ".navigation-user .add-member-content"
  );

  const showContent = (content) => {
    controlNavUser.classList.add("hidden");
    [
      editExcelLinkContent,
      editProfileContent,
      memberControlContent,
      addMemberContent,
    ].forEach((c) => c.classList.add("hidden"));
    content.classList.remove("hidden");
  };

  // edit excel link
  document
    .querySelector(".control-nav-user .edit-excel-link")
    .addEventListener("click", async () => {
      await getExcelLink();
      showContent(editExcelLinkContent);
    });

  document
    .querySelector(".button-excel-form .btn-edit")
    .addEventListener("click", () => {
      const link = document.querySelector(
        ".edit-excel-content .edit-excel-form input.edit-rc-excel"
      ).value;
      editExcelLink(link);
    });

  // edit profile
  document
    .querySelector(".control-nav-user .edit-profile")
    .addEventListener("click", () => {
      showContent(editProfileContent);
    });

  // member control
  document
    .querySelector(".control-nav-user .member-control")
    .addEventListener("click", () => {
      showContent(memberControlContent);
    });

  const buttonRole = document.querySelector(
    ".add-member-control-role div.dropdown-add-member button"
  );
  let roleMember = ""; // simpan pilihan global

  document
    .querySelectorAll(
      ".add-member-control-role div.dropdown-add-member ul li a.dropdown-item"
    )
    .forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault(); // kalau pakai <a href="#">
        buttonRole.textContent = item.textContent.trim();
        roleMember = item.dataset.value;
        buttonRole.dataset.value = roleMember; // opsional
      });
    });

  // tombol "Add Member" di dalam member-control
  document.querySelector(".btn-add-member").addEventListener("click", () => {
    showContent(addMemberContent);
  });

  document.getElementById("add-member-btn").addEventListener("click", () => {
    const emailMember = document.querySelector("input.add-member-email");
    const usernameMember = document.querySelector("input.add-member-username");
    const password = document.getElementById("password-new-member");
    const passwordValidation = document.getElementById(
      "password-new-member-validation"
    );

    const representative = profile.role === "responsible" ? true : false;
    const thisNewRole =
      profile.role != "responsible" ? profile.role : roleMember;

    if (!thisNewRole) {
      alert("Please select a role first!");
      return;
    }

    if (password.value === passwordValidation.value) {
      addMember(
        emailMember.value,
        usernameMember.value,
        representative,
        password.value,
        thisNewRole,
        profile.user_id
      );

      emailMember.value = "";
      usernameMember.value = "";
      password.value = "";
      passwordValidation.value = "";
    } else {
      alert("Password you input is not the same. Please check again!");
    }
  });

  // semua tombol cancel
  document.querySelectorAll(".btn-cancel").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.id === "cancel-add-member") {
        // Cancel khusus Add Member → balik ke Member Control
        addMemberContent.classList.add("hidden");
        memberControlContent.classList.remove("hidden");
      } else {
        // Cancel lainnya → balik ke menu utama
        [
          editExcelLinkContent,
          editProfileContent,
          memberControlContent,
          addMemberContent,
        ].forEach((c) => c.classList.add("hidden"));
        controlNavUser.classList.remove("hidden");
      }
    });
  });

  const tBodyMembers = document.querySelector(
    ".member-control-content table tbody"
  );

  tBodyMembers.addEventListener("click", (e) => {
    if (e.target.closest(".btn-set-active-member")) {
      const userId = e.target.closest(".btn-set-active-member").dataset.id;
      setActiveMember(userId);
    }

    if (e.target.closest(".btn-edit-password-member")) {
      const btn = e.target.closest(".btn-edit-password-member");
      const emailMember = btn.dataset.email;
      const usernameMember = btn.dataset.username;
      const UserIdMember = btn.dataset.id;

      // isi overlay
      document.getElementById("member-edit-text-username").textContent =
        usernameMember;
      document.getElementById("member-edit-text-email").textContent =
        emailMember;

      // tampilkan overlay
      const overlay = document.querySelector(".overlay-edit-member");
      overlay.classList.remove("hidden");

      // tombol edit password di overlay
      document.getElementById("overlay-edit").onclick = async function () {
        const newPassword = document.getElementById(
          "edit-password-member"
        ).value;
        if (!newPassword) {
          alert("Please input new password!");
          return;
        }
        await editProfileMember(
          emailMember,
          usernameMember,
          newPassword,
          UserIdMember,
          "member"
        );
        overlay.classList.add("hidden"); // tutup setelah sukses
        getAllMembers(profile.user_id);
      };

      // tombol close overlay
      document.querySelector(".overlay-close").onclick = function () {
        overlay.classList.add("hidden");
      };
    }
  });

  document
    .getElementById("btn-edit-profile")
    .addEventListener("click", async function () {
      const emailInput = document.querySelector("input.edit-user-email").value;
      const usernameInput = document.querySelector(
        "input.edit-user-username"
      ).value;
      const passwordInput = document.getElementById(
        "input-user-password"
      ).value;
      const passwordValidation = document.getElementById(
        "input-user-retype-password"
      ).value;

      if (passwordInput === "") {
        await editProfileMember(
          emailInput,
          usernameInput,
          null,
          profile.user_id,
          "profile"
        );
      } else if (passwordInput === passwordValidation) {
        await editProfileMember(
          emailInput,
          usernameInput,
          passwordInput,
          profile.user_id,
          "profile"
        );
      } else {
        alert("Password you input doesn't matched!");
      }
    });
});
