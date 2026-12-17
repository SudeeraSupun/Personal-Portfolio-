function toggleMenu() {
    const navLinks = document.getElementById("navLinks");
    const menuButton = document.querySelector(".menu-btn");

    if (!navLinks) return;

    const isOpen = navLinks.classList.toggle("active");

    if (menuButton) {
        menuButton.setAttribute("aria-expanded", String(isOpen));
    }
}

// Close the mobile menu after selecting a navigation link.
const navLinksElement = document.getElementById("navLinks");

if (navLinksElement) {
    navLinksElement.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinksElement.classList.remove("active");

            const menuButton = document.querySelector(".menu-btn");
            if (menuButton) {
                menuButton.setAttribute("aria-expanded", "false");
            }
        });
    });
}


/* =================================
   CURRENT YEAR
================================= */

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


/* =================================
   BACK TO TOP BUTTON
================================= */

const backToTop = document.getElementById("backToTop");

if (backToTop) {
    const updateBackToTop = () => {
        backToTop.classList.toggle("show", window.scrollY > 300);
    };

    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();

    backToTop.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}


/* =================================
   PORTFOLIO STATISTICS COUNTER
================================= */

const counters = document.querySelectorAll(".counter");

function showCounterFinalValue(counter) {
    const target = Number(counter.dataset.target);

    if (Number.isFinite(target)) {
        counter.textContent = `${target}+`;
    }
}

if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const counter = entry.target;
            const target = Number(counter.dataset.target);

            if (!Number.isFinite(target)) {
                observer.unobserve(counter);
                return;
            }

            const duration = 1500;
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const progress = Math.min((currentTime - startTime) / duration, 1);
                counter.textContent = Math.floor(target * progress);

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = `${target}+`;
                }
            }

            requestAnimationFrame(updateCounter);
            observer.unobserve(counter);
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => counterObserver.observe(counter));
} else {
    counters.forEach(showCounterFinalValue);
}


/* =================================
   SCROLL REVEAL ANIMATION
================================= */

const revealElements = document.querySelectorAll(
    ".section, .statistics-section, .contact, .project-card"
);

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("active");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    revealElements.forEach(element => {
        element.classList.add("reveal");
        revealObserver.observe(element);
    });
} else {
    revealElements.forEach(element => {
        element.classList.add("reveal", "active");
    });
}


/* =================================
   CONTACT FORM - OPEN EMAIL CLIENT
================================= */

const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const formData = new FormData(contactForm);
        const name = String(formData.get("name") || "").trim();
        const senderEmail = String(formData.get("email") || "").trim();
        const subject = String(formData.get("subject") || "Portfolio contact message").trim();
        const message = String(formData.get("message") || "").trim();

        const body = `Name: ${name}\nEmail: ${senderEmail}\n\nMessage:\n${message}`;
        const mailtoLink = `mailto:sudeerasupunkumara@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        window.location.href = mailtoLink;
    });
}
