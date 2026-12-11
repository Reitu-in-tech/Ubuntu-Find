async function loadDashboard() {
  // Get user from localStorage
  const userJSON = localStorage.getItem("ubuntuFindUser");
  if (!userJSON) {
    window.location.href = "login.html";
    return;
  }

  const user = JSON.parse(userJSON);

  // Update greeting
  const greetingElement = document.getElementById("userGreeting");
  if (greetingElement) {
    greetingElement.textContent = `Welcome, ${user.name}!`;
  }

  try {
    const lostRes = await fetch("/api/items?type=lost");
    const lostData = await lostRes.json();
    const lost = lostData.success ? lostData.items : [];

    const foundRes = await fetch("/api/items?type=found");
    const foundData = await foundRes.json();
    const found = foundData.success ? foundData.items : [];

    let lostHTML = "";
    let foundHTML = "";

    lost.forEach(item => {
      lostHTML += `
        <div class="card">
          <h3>${item.item_name}</h3>
          <p>${item.description}</p>
          <p>📍 ${item.location}</p>
          <p>📅 ${new Date(item.date_lost_found).toLocaleDateString()}</p>
          <p>📞 ${item.contact}</p>
          <p><small>Posted by: ${item.owner_name || "Unknown"}</small></p>
        </div>
      `;
    });

    found.forEach(item => {
      foundHTML += `
        <div class="card">
          <h3>${item.item_name}</h3>
          <p>${item.description}</p>
          <p>📍 ${item.location}</p>
          <p>📅 ${new Date(item.date_lost_found).toLocaleDateString()}</p>
          <p>📞 ${item.contact}</p>
          <p><small>Posted by: ${item.owner_name || "Unknown"}</small></p>
        </div>
      `;
    });

    const lostContainer = document.getElementById("lostItems");
    const foundContainer = document.getElementById("foundItems");

    if (lostContainer) {
      lostContainer.innerHTML = lostHTML || "<p>No lost items posted yet</p>";
    }
    if (foundContainer) {
      foundContainer.innerHTML = foundHTML || "<p>No found items posted yet</p>";
    }

  } catch (error) {
    console.error("Error loading dashboard:", error);
    document.getElementById("lostItems").innerHTML = "<p>Error loading items</p>";
    document.getElementById("foundItems").innerHTML = "<p>Error loading items</p>";
  }
}

loadDashboard();