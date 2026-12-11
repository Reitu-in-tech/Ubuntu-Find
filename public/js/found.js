const form = document.getElementById("foundForm");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const userJSON = localStorage.getItem("ubuntuFindUser");

    if (!userJSON) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const user = JSON.parse(userJSON);
    const userId = user.id;

    const item = {
        user_id: Number(userId),
        type: "found",
        item_name: document.getElementById("itemName").value,
        description: document.getElementById("description").value,
        location: document.getElementById("location").value,
        date_lost_found: document.getElementById("dateLostFound").value,
        contact: document.getElementById("contact").value
    };

    try {
        const response = await fetch("/api/items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(item)
        });

        const data = await response.json();

        if (data.success) {
            alert("Found item posted successfully!");
            window.location.href = "dashboard.html";
        } else {
            alert(data.message);
        }

    } catch (error) {
        console.error(error);
        alert("Something went wrong.");
    }
});