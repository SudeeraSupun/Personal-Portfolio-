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


/* =================================
   GITHUB PUBLIC REPOSITORIES
   Loads the account's public projects automatically.
================================= */
(() => {
    const USERNAME = "SudeeraSupun";
    const container = document.getElementById("githubRepositories");
    if (!container) return;

    const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);

    const projectKeywords = [
        { terms: ["hotel"], selector: 'a[href*="Hotel-Management"]' },
        { terms: ["flora", "plant"], selector: 'a[href*="github.com/SudeeraSupun"]' },
        { terms: ["pawcare", "pet"], selector: 'a[href*="figma.com/design"]' }
    ];

    async function loadRepositories() {
        try {
            const response = await fetch(
                `https://api.github.com/users/${USERNAME}/repos?type=owner&sort=updated&per_page=100`,
                { headers: { "Accept": "application/vnd.github+json" } }
            );

            if (!response.ok) {
                throw new Error(response.status === 403
                    ? "GitHub API rate limit reached. Please open the GitHub profile to view all projects."
                    : "Could not load GitHub repositories right now.");
            }

            const repositories = await response.json();
            const publicRepos = repositories
                .filter(repo => !repo.private)
                .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

            // Point existing project buttons to matching repositories when available.
            const cards = document.querySelectorAll(".project-card");
            cards.forEach(card => {
                const text = card.innerText.toLowerCase();
                const match = publicRepos.find(repo => {
                    const name = repo.name.toLowerCase();
                    if (text.includes("hotel")) return name.includes("hotel");
                    if (text.includes("flora") || text.includes("plant")) {
                        return name.includes("flora") || name.includes("plant");
                    }
                    if (text.includes("pawcare") || text.includes("pet care")) {
                        return name.includes("pawcare") || name.includes("pet");
                    }
                    return false;
                });

                const link = card.querySelector(".project-btn");
                if (link && match) {
                    link.href = match.html_url;
                    link.innerHTML = 'View Source Code <span aria-hidden="true">↗</span>';
                } else if (link && link.href.includes("Thenuka-Dissanayaka")) {
                    link.href = `https://github.com/${USERNAME}`;
                    link.innerHTML = 'Visit GitHub Profile <span aria-hidden="true">↗</span>';
                }
            });

            if (!publicRepos.length) {
                container.innerHTML = '<p class="github-error">No public repositories were found. Visit my GitHub profile for updates.</p>';
                return;
            }

            container.innerHTML = publicRepos.map(repo => {
                const description = repo.description || "Source code and project files available in this repository.";
                const language = repo.language || "Not specified";
                const updated = repo.updated_at
                    ? new Date(repo.updated_at).toLocaleDateString(undefined, { year: "numeric", month: "short" })
                    : "";
                return `
                    <article class="github-repo-card">
                        <div class="github-repo-top">
                            <h4>${escapeHTML(repo.name)}</h4>
                            <span class="github-repo-visibility">PUBLIC</span>
                        </div>
                        <p>${escapeHTML(description)}</p>
                        <div class="github-repo-meta">
                            <span>● ${escapeHTML(language)}</span>
                            <span>★ ${Number(repo.stargazers_count) || 0}</span>
                            <span>⑂ ${Number(repo.forks_count) || 0}</span>
                            <span>Updated ${escapeHTML(updated)}</span>
                        </div>
                        <a class="github-repo-link" href="${escapeHTML(repo.html_url)}"
                           target="_blank" rel="noopener noreferrer">
                            View Source Code <span aria-hidden="true">↗</span>
                        </a>
                    </article>`;
            }).join("");
        } catch (error) {
            console.error("GitHub repository loading failed:", error);
            container.innerHTML = `<p class="github-error">${escapeHTML(error.message)} <a href="https://github.com/${USERNAME}" target="_blank" rel="noopener noreferrer">Open GitHub Profile ↗</a></p>`;
        }
    }

    loadRepositories();
})();
