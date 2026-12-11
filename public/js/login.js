const loginForm = document.getElementById("loginForm");

const loginMessage =
    document.getElementById("loginMessage");

const loginButton =
    document.getElementById("loginButton");


loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();


    const email =
        document.getElementById("email").value.trim();

    const password =
        document.getElementById("password").value;

    const rememberMe =
        document.getElementById("rememberMe").checked;


    // ========================================
    // VALIDATION
    // ========================================

    if (!email || !password) {

        showLoginMessage(
            "Please enter your email and password.",
            "error"
        );

        return;

    }


    // ========================================
    // BUTTON
    // ========================================

    loginButton.disabled = true;

    loginButton.innerHTML =
        "Signing in...";


    try {

        // ========================================
        // SEND LOGIN REQUEST
        // ========================================

        const response =
            await fetch("/api/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    email: email,

                    password: password

                })

            });


        const data =
            await response.json();


        // ========================================
        // LOGIN FAILED
        // ========================================

        if (!response.ok) {

            showLoginMessage(
                data.message ||
                "Login failed.",
                "error"
            );

            loginButton.disabled = false;

            loginButton.innerHTML =
                "<span>Login</span><span class='login-arrow'>→</span>";

            return;

        }


        // ========================================
        // LOGIN SUCCESS
        // ========================================

        const user = data.user;


        /*
         * Save the logged-in user's information.
         *
         * localStorage = stays after browser closes
         * sessionStorage = disappears when browser closes
         */

        const storage =
            rememberMe
                ? localStorage
                : sessionStorage;


        storage.setItem(
            "ubuntuFindUser",
            JSON.stringify(user)
        );


        showLoginMessage(
            "Login successful! Redirecting...",
            "success"
        );


        // Redirect to Dashboard

        setTimeout(() => {

            window.location.href =
                "dashboard.html";

        }, 1000);


    } catch (error) {

        console.error(
            "LOGIN ERROR:",
            error
        );


        showLoginMessage(
            "Could not connect to the server.",
            "error"
        );


        loginButton.disabled = false;

        loginButton.innerHTML =
            "<span>Login</span><span class='login-arrow'>→</span>";

    }

});


// ========================================
// MESSAGE FUNCTION
// ========================================

function showLoginMessage(message, type) {

    loginMessage.style.display = "block";

    loginMessage.textContent = message;


    if (type === "success") {

        loginMessage.style.background =
            "#ecfdf3";

        loginMessage.style.color =
            "#15803d";

        loginMessage.style.border =
            "1px solid #bbf7d0";

    } else {

        loginMessage.style.background =
            "#fef2f2";

        loginMessage.style.color =
            "#dc2626";

        loginMessage.style.border =
            "1px solid #fecaca";

    }

}