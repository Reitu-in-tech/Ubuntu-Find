async function searchItems() {
  const keyword = document.getElementById("searchInput").value;
  const location = document.getElementById("locationInput").value || "";
  const type = document.getElementById("typeFilter").value || "";

  let url = `/api/items?search=${encodeURIComponent(keyword)}`;
  if (location) url += `&location=${encodeURIComponent(location)}`;
  if (type) url += `&type=${type}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!data.success) {
      document.getElementById("results").innerHTML = "<p>Error loading results</p>";
      return;
    }

    let html = "";

    if (data.items.length === 0) {
      html = "<p>No items found. Try a different search.</p>";
    } else {
      data.items.forEach(item => {
        html += `
          <div class="card">
            <h3>${item.item_name}</h3>
            <p>${item.description}</p>
            <p><strong>Type:</strong> ${item.type === "lost" ? "Lost" : "Found"}</p>
            <p><strong>Location:</strong> ${item.location}</p>
            <p><strong>Date:</strong> ${new Date(item.date_lost_found).toLocaleDateString()}</p>
            <p><strong>Contact:</strong> ${item.contact}</p>
            <p><strong>Posted by:</strong> ${item.owner_name || "Unknown"}</p>
          </div>
        `;
      });
    }

    document.getElementById("results").innerHTML = html;
  } catch (error) {
    console.error(error);
    document.getElementById("results").innerHTML = "<p>Error loading results</p>";
  }
}