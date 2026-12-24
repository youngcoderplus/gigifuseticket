/*const elements = document.querySelectorAll('.fade');

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('show');
        }
    });
});

elements.forEach(el => observer.observe(el));

// Smooth scroll
document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});*/
/*
async function loadTicket() {
    const token = localStorage.getItem('token');

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const res = await fetch('/api/ticket/me', {
        headers: { 'Authorization': token }
    });

    const data = await res.json();

    document.getElementById('ticket').innerHTML = `
        <h3>${data.name}</h3>
        <p>${data.ticket_type}</p>
        <img src="${data.qr}">
    `;
}

if (window.location.pathname.includes("dashboard")) {
    loadTicket();
}*/


// ======================
// LOGIN FUNCTION
// ======================

async function login() {

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const res =
        await fetch('/api/auth/login', {

            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                password
            })

        });

    const data = await res.json();

    if (!res.ok) {

        alert(data.message);
        return;

    }

    localStorage.setItem("token", data.token);

    // ADMIN
    if (data.role === "admin") {

        window.location.href = "admin-dashboard.html";
        return;

    }

    // NORMAL USER
    window.location.href = "dashboard.html";

}



// ======================
// LOAD USER TICKET
// ======================

async function loadTicket() {

    const token =
        localStorage.getItem("token");

    if (!token) {

        window.location.href = "login.html";
        return;

    }

    const res =
        await fetch('/api/ticket/me', {

            headers: {
                Authorization: token
            }

        });

    const data = await res.json();

    document.getElementById("ticket").innerHTML = `

        <h3>${data.name}</h3>

        <p>${data.ticket_type}</p>

        <img src="${data.qr}">

    `;

}



// ======================
// AUTO LOAD DASHBOARD
// ======================

if (
    window.location.pathname.includes("dashboard.html")
) {

    loadTicket();

}







