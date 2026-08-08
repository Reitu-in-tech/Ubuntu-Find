async function loadDashboard() {

  const lostRes = await fetch("/api/lost");
  const lost = await lostRes.json();

  const foundRes = await fetch("/api/found");
  const found = await foundRes.json();

  let lostHTML = "";
  let foundHTML = "";

  lost.forEach(item => {
    lostHTML += `
      <div class="card">
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <p>📍 ${item.location}</p>
        <p>📞 ${item.contact}</p>
      </div>
    `;
  });

  found.forEach(item => {
    foundHTML += `
      <div class="card">
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <p>📍 ${item.location}</p>
        <p>📞 ${item.contact}</p>
      </div>
    `;
  });

  document.getElementById("lostItems").innerHTML = lostHTML;
  document.getElementById("foundItems").innerHTML = foundHTML;
}

loadDashboard();