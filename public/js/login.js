document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const response = await fetch("/api/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: document.getElementById("email").value,
      password: document.getElementById("password").value
    })
  });

  const data = await response.json();

  document.getElementById("message").innerText = data.message;
});