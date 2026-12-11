const registerForm =
    document.getElementById("registerForm");

const registerMessage =
    document.getElementById("registerMessage");

const registerButton =
    document.getElementById("registerButton");


registerForm.addEventListener("submit", async (event) => {

    event.preventDefault();


    const name =
        document.getElementById("name").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const password =
        document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const terms =
        document.getElementById("terms").checked;


    // ========================================
    // VALIDATION
    // ========================================

    if (!name || !email || !password || !confirmPassword) {

        showMessage(
            "Please fill in all fields.",
            "error"
        );

        return;

    }


    if (password.length < 6) {

        showMessage(
            "Password must be at least 6 characters.",
            "error"
        );

        return;

    }


    if (password !== confirmPassword) {

        showMessage(
            "Passwords do not match.",
            "error"
        );

        return;

    }


    if (!terms) {

        showMessage(
            "Please accept the Terms & Conditions.",
            "error"
        );

        return;

    }


    // ========================================
    // BUTTON
    // ========================================

    registerButton.disabled = true;

    registerButton.innerHTML =
        "Creating account...";


    try {

        // ========================================
        // SEND TO BACKEND
        // ========================================

        const response =
            await fetch("/api/register", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: name,

                    email: email,

                    password: password

                })

            });


        const data =
            await response.json();


        // ========================================
        // ERROR
        // ========================================

        if (!response.ok) {

            showMessage(
                data.message ||
                "Registration failed.",
                "error"
            );

            registerButton.disabled = false;

            registerButton.innerHTML =
                "<span>Create Account</span><span>→</span>";

            return;

        }


        // ========================================
        // SUCCESS
        // ========================================

        showMessage(
            "Account created successfully! Redirecting to login...",
            "success"
        );


        registerForm.reset();


        setTimeout(() => {

            window.location.href =
                "login.html";

        }, 1500);


    } catch (error) {

        console.error(
            "REGISTER ERROR:",
            error
        );


        showMessage(
            "Could not connect to the server.",
            "error"
        );


        registerButton.disabled = false;

        registerButton.innerHTML =
            "<span>Create Account</span><span>→</span>";

    }

});


// ========================================
// MESSAGE FUNCTION
// ========================================

function showMessage(message, type) {

    registerMessage.style.display = "block";

    registerMessage.textContent = message;


    if (type === "success") {

        registerMessage.style.background =
            "#ecfdf3";

        registerMessage.style.color =
            "#15803d";

        registerMessage.style.border =
            "1px solid #bbf7d0";

    } else {

        registerMessage.style.background =
            "#fef2f2";

        registerMessage.style.color =
            "#dc2626";

        registerMessage.style.border =
            "1px solid #fecaca";

    }

}
   