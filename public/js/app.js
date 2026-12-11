// ========================================
// SHARED UTILITIES FOR UBUNTU FIND APP
// ========================================

/**
 * Check if user is logged in (checks both localStorage and sessionStorage)
 * @returns {Object|null} User object or null if not logged in
 */
function getLoggedInUser() {
    const userJSON =
        localStorage.getItem("ubuntuFindUser") ||
        sessionStorage.getItem("ubuntuFindUser");

    if (!userJSON) {
        return null;
    }

    try {
        return JSON.parse(userJSON);
    } catch (e) {
        localStorage.removeItem("ubuntuFindUser");
        sessionStorage.removeItem("ubuntuFindUser");
        return null;
    }
}

/**
 * Check if user is authenticated, redirect to login if not
 * @param {string} redirectPage - Page to return to after login
 */
function requireLogin(redirectPage = null) {
    const user = getLoggedInUser();

    if (!user) {
        const targetPage = redirectPage
            ? `?redirect=${encodeURIComponent(redirectPage)}`
            : "";
        window.location.href = `login.html${targetPage}`;
        return false;
    }

    return true;
}

/**
 * Logout the current user
 */
function logout() {
    localStorage.removeItem("ubuntuFindUser");
    sessionStorage.removeItem("ubuntuFindUser");
    window.location.href = "login.html";
}

/**
 * Show notification message
 * @param {string} message - Message to display
 * @param {string} type - "success", "error", "info", or "warning"
 * @param {number} duration - Duration in ms (0 = permanent)
 */
function showNotification(message, type = "info", duration = 3000) {
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    const styles = {
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: "9999",
        padding: "16px 20px",
        borderRadius: "8px",
        fontWeight: "500",
        maxWidth: "400px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
    };

    const typeStyles = {
        success: {
            backgroundColor: "#ecfdf3",
            color: "#15803d",
            border: "1px solid #bbf7d0"
        },
        error: {
            backgroundColor: "#fef2f2",
            color: "#dc2626",
            border: "1px solid #fecaca"
        },
        info: {
            backgroundColor: "#eff6ff",
            color: "#0369a1",
            border: "1px solid #bae6fd"
        },
        warning: {
            backgroundColor: "#fffbeb",
            color: "#b45309",
            border: "1px solid #fde68a"
        }
    };

    Object.assign(notification.style, styles, typeStyles[type] || typeStyles.info);
    document.body.appendChild(notification);

    if (duration > 0) {
        setTimeout(() => {
            notification.style.opacity = "0";
            notification.style.transition = "opacity 0.3s ease";
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }

    return notification;
}

/**
 * Format date to readable format
 * @param {string|Date} dateString - Date to format
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

/**
 * Fetch with error handling
 * @param {string} url - URL to fetch
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Response data
 */
async function apiFetch(url, options = {}) {
    try {
        const response = await fetch(url, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "API request failed");
        }

        return data;
    } catch (error) {
        console.error("API Error:", error);
        showNotification(error.message, "error");
        throw error;
    }
}

/**
 * Update user greeting on page
 */
function updateUserGreeting() {
    const user = getLoggedInUser();
    const greetingElement = document.getElementById("userGreeting");

    if (greetingElement && user) {
        greetingElement.textContent = `Welcome, ${user.name}!`;
    }
}

/**
 * Initialize page based on login status
 */
function initializePage() {
    const user = getLoggedInUser();

    updateUserGreeting();

    const loggedInElements = document.querySelectorAll("[data-require-login]");
    const loggedOutElements = document.querySelectorAll("[data-require-logout]");

    loggedInElements.forEach(el => {
        el.style.display = user ? "block" : "none";
    });

    loggedOutElements.forEach(el => {
        el.style.display = user ? "none" : "block";
    });
}

document.addEventListener("DOMContentLoaded", initializePage);