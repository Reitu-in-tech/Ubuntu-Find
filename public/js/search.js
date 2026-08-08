async function searchItems() {
  const keyword = document.getElementById("searchInput").value;

  const response = await fetch(`/api/search?q=${keyword}`);
  const data = await response.json();

  let html = "";

  data.forEach(item => {
    html += `
      <div class="card">
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <p><strong>Location:</strong> ${item.location}</p>
        <p><strong>Contact:</strong> ${item.contact}</p>
      </div>
    `;
  });

  document.getElementById("results").innerHTML = html;
}