document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const response = await fetch("/api/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      password: document.getElementById("password").value
    })
  });

  const data = await response.json();

  document.getElementById("message").innerText =
    data.message || "Registered successfully";
});
   