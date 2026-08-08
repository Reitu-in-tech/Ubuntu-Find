document.getElementById("lostForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const response = await fetch("/api/lost", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      title: document.getElementById("title").value,
      description: document.getElementById("description").value,
      location: document.getElementById("location").value,
      contact: document.getElementById("contact").value
    })
  });

  const data = await response.json();

  document.getElementById("message").innerText = data.message;
});