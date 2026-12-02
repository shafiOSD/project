
const USERS_KEY = "queueless_users";
const CURRENT_USER_KEY = "queueless_current_user";

function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function showMessage(message, type = "error") {
    const msg = document.getElementById("msg");

    if (!msg) return;

    msg.textContent = message;
    msg.className = "alert alert-" + type;
    msg.hidden = false;
}

function hideMessage() {
    const msg = document.getElementById("msg");

    if (msg) {
        msg.hidden = true;
        msg.textContent = "";
    }
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
    return /^(?:\+?88)?01[3-9]\d{8}$/.test(phone);
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();
        hideMessage();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!email || !password) {
            showMessage("Please enter your email/phone and password.");
            return;
        }

        const users = getUsers();

        const user = users.find(function(u) {
            return (
                (u.email.toLowerCase() === email.toLowerCase() ||
                u.phone === email) &&
                u.password === password
            );
        });

        if (!user) {
            showMessage("Invalid email/phone or password.");
            return;
        }

        if (user.role === "provider" && !user.approved) {
            showMessage("Your account is waiting for admin approval.");
            return;
        }

        const currentUser = {...user};
        delete currentUser.password;

        localStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify(currentUser)
        );

        if (user.role === "provider") {
            window.location.href = "profile.html";
        } else {
            window.location.href = "book.html";
        }
    });
}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    let selectedRole = "customer";

    const toggleButtons = document.querySelectorAll(".toggle button");
    const providerFields = document.getElementById("providerFields");

    toggleButtons.forEach(function(button) {
        button.addEventListener("click", function() {
            selectedRole = button.dataset.type;

            toggleButtons.forEach(function(btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            providerFields.hidden = selectedRole !== "provider";
            hideMessage();
        });
    });

    registerForm.addEventListener("submit", function(e) {
        e.preventDefault();
        hideMessage();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.querySelector('[name="phone"]').value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const shopName = document.getElementById("shopName")?.value.trim() || "";
        const category = document.getElementById("category")?.value || "";
        const address = document.getElementById("address")?.value.trim() || "";

        if (!name || !email || !phone || !password || !confirmPassword) {
            showMessage("Please fill in all required fields.");
            return;
        }

        if (!isValidEmail(email)) {
            showMessage("Please enter a valid email address.");
            return;
        }

        if (!isValidPhone(phone)) {
            showMessage("Please enter a valid Bangladesh phone number.");
            return;
        }

        if (password.length < 6) {
            showMessage("Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Passwords do not match.");
            return;
        }

        if (selectedRole === "provider" && (!shopName || !category || !address)) {
            showMessage("Please complete all service provider fields.");
            return;
        }

        const users = getUsers();

        const exists = users.some(function(user) {
            return user.email.toLowerCase() === email.toLowerCase() ||
                   user.phone === phone;
        });

        if (exists) {
            showMessage("Email or phone number already registered.");
            return;
        }

        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            phone: phone,
            password: password,
            role: selectedRole,
            shopName: selectedRole === "provider" ? shopName : "",
            category: selectedRole === "provider" ? category : "",
            address: selectedRole === "provider" ? address : "",
            approved: selectedRole === "customer"
        };

        users.push(newUser);
        saveUsers(users);

        registerForm.hidden = true;

        const done = document.getElementById("done");
        const doneText = document.getElementById("doneText");

        done.hidden = false;

        if (selectedRole === "provider") {
            doneText.textContent = "Registration successful! Your service provider account is waiting for admin approval.";
        } else {
            doneText.textContent = "Registration successful! You can now log in to your account.";
        }
    });
}
