// DOM Utility Functions

function toggleDropdown(id) {
    hideAll();
    document.getElementById(id).classList.add("show");
}

function hideAll() {
    document.querySelectorAll(".dropdown").forEach(el => {
        el.classList.remove("show");
    });
}

document.addEventListener("click", function (e) {
    if (!e.target.closest(".header") && !e.target.closest(".dropdown")) {
        hideAll();
    }
});
