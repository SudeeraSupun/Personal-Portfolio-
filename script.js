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

const counters = document.querySelectorAll(".counter:not(#totalViews)");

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
   SUPABASE PORTFOLIO VIEW COUNTER
   Counts one view per browser tab session.
   Refreshes the displayed total every 5 seconds.
================================= */

(() => {
    // Public project URL and publishable key.
    // Never put a Supabase secret/service-role key in frontend code.
    const SUPABASE_URL = "https://jakrfersfazdiewsmakr.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_v-T5Art40Zp5HoKgKM3iZQ_dNM-FTTV";

    const viewElement = document.getElementById("totalViews");
    const sessionKey = "sudeera_portfolio_view_counted_v1";

    if (!viewElement) {
        console.error("Total Views element (#totalViews) was not found in index.html.");
        return;
    }

    viewElement.textContent = "Loading...";

    if (!window.supabase || typeof window.supabase.createClient !== "function") {
        console.error("Supabase client could not be loaded. Check your internet connection.");
        viewElement.textContent = "—";
        return;
    }

    const supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

    function displayViewCount(value) {
        const count = Number(value);
        if (Number.isFinite(count) && count >= 0) {
            viewElement.textContent = count.toLocaleString();
        }
    }

    async function fetchPortfolioViews() {
        try {
            const { data, error } = await supabaseClient.rpc("get_portfolio_views");

            if (error) {
                console.error("Could not load portfolio views:", error.message);
                return;
            }

            displayViewCount(data);
        } catch (error) {
            console.error("Unexpected error while loading portfolio views:", error);
        }
    }

    async function registerPortfolioView() {
        let alreadyCounted = false;

        try {
            alreadyCounted = sessionStorage.getItem(sessionKey) === "true";
        } catch (storageError) {
            // If browser storage is blocked, still try to display the total.
            console.warn("Session storage is unavailable:", storageError);
        }

        if (alreadyCounted) {
            await fetchPortfolioViews();
            return;
        }

        try {
            const { data, error } = await supabaseClient.rpc("increment_portfolio_views");

            if (error) {
                console.error("Could not record portfolio view:", error.message);
                await fetchPortfolioViews();
                return;
            }

            displayViewCount(data);
        } catch (error) {
            console.error("Unexpected error while recording portfolio view:", error);
            await fetchPortfolioViews();
            return;
        }

        try {
            sessionStorage.setItem(sessionKey, "true");
        } catch (storageError) {
            console.warn("Could not save the session view marker:", storageError);
        }
    }

    // Count this tab's first visit, then keep the visible total fresh.
    registerPortfolioView();
    window.setInterval(fetchPortfolioViews, 5000);

    // Refresh immediately when the visitor returns to the tab.
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) fetchPortfolioViews();
    });
})();
