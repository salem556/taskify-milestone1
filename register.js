const registerForm = document.getElementById("registerForm");
registerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("newEmail").value;
    const password = document.getElementById("newPassword").value;

    if (localStorage.getItem(email)) {
        document.getElementById("registerError").textContent = "An account with this email already exists.";
    } else {
        localStorage.setItem(email, password);
        alert("Registration successful!");
        window.location.href = "index.html";
    }
});