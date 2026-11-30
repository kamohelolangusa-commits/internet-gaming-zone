// Internet & Gaming Zone JavaScript

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value == null ? "" : String(value);
    return element.innerHTML;
}

document.addEventListener("DOMContentLoaded", function () {

    console.log("INTERNET & GAMING ZONE website loaded successfully!");

    const tournamentList = document.getElementById("publicTournamentList");
    const announcementList = document.getElementById("publicAnnouncementList");

    if (tournamentList || announcementList) {
        function loadPublicUpdates() {
            fetch("dashboard_data.php?_=" + Date.now(), { cache: "no-store" })
                .then(function (response) {
                    if (!response.ok) throw new Error("Could not load website updates.");
                    return response.json();
                })
                .then(function (data) {
                    if (tournamentList) {
                        tournamentList.innerHTML = data.tournaments.map(function (item) {
                            return '<article class="public-update"><h3>' + escapeHtml(item.title) +
                                '</h3><p>' + escapeHtml(item.game) + ' · ' + escapeHtml(item.event_date) +
                                ' · ' + escapeHtml(item.venue) + '</p></article>';
                        }).join("");

                        const placeholder = tournamentList.closest(".event-placeholder");
                        if (placeholder) {
                            const placeholderHeading = placeholder.querySelector("h3");
                            const placeholderText = placeholder.querySelector(":scope > p");
                            if (data.tournaments.length > 0) {
                                if (placeholderHeading) placeholderHeading.style.display = "none";
                                if (placeholderText) placeholderText.style.display = "none";
                            } else {
                                if (placeholderHeading) placeholderHeading.style.display = "";
                                if (placeholderText) placeholderText.style.display = "";
                            }
                        }
                    }
                    if (announcementList) {
                        announcementList.innerHTML = data.announcements.map(function (item) {
                            return '<article class="public-announcement"><strong>' + escapeHtml(item.title) +
                                '</strong><p>' + escapeHtml(item.message) + '</p></article>';
                        }).join("");
                    }
                })
                .catch(function () {
                    let tournaments = [];
                    let announcements = [];

                    try {
                        tournaments = JSON.parse(localStorage.getItem("igz-tournaments") || "[]");
                        announcements = JSON.parse(localStorage.getItem("igz-announcements") || "[]");
                    } catch (error) {
                        tournaments = [];
                        announcements = [];
                    }

                    if (tournamentList) {
                        tournamentList.innerHTML = tournaments.map(function (item) {
                            return '<article class="public-update"><h3>' + escapeHtml(item.title) +
                                '</h3><p>' + escapeHtml(item.game) + ' · ' + escapeHtml(item.event_date) +
                                ' · ' + escapeHtml(item.venue) + '</p></article>';
                        }).join("");
                    }
                    if (announcementList) {
                        announcementList.innerHTML = announcements.map(function (item) {
                            return '<article class="public-announcement"><strong>' + escapeHtml(item.title) +
                                '</strong><p>' + escapeHtml(item.message) + '</p></article>';
                        }).join("");
                    }
                });
        }

        loadPublicUpdates();
        window.setInterval(loadPublicUpdates, 15000);
    }

    const teamRegistration = document.getElementById("teamRegistration");

    if (teamRegistration) {
        teamRegistration.addEventListener("submit", async function (event) {
            event.preventDefault();

            const formMessage = document.getElementById("formMessage");
            const submitButton = teamRegistration.querySelector("button[type='submit']");
            const originalButtonText = submitButton.textContent;

            submitButton.disabled = true;
            submitButton.textContent = "Registering...";
            formMessage.textContent = "";

            try {
                const response = await fetch("register_team.php", {
                    method: "POST",
                    body: new FormData(teamRegistration)
                });
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || "The team could not be registered.");
                }

                formMessage.textContent = result.message;
                teamRegistration.reset();
            } catch (error) {
                try {
                    const formData = new FormData(teamRegistration);
                    const registrations = JSON.parse(localStorage.getItem("igz-registrations") || "[]");
                    registrations.unshift({
                        teamName: formData.get("teamName"),
                        game: formData.get("game"),
                        captainName: formData.get("captainName"),
                        email: formData.get("email"),
                        phone: formData.get("phone"),
                        playerCount: Number(formData.get("players")),
                        playersNames: formData.get("playersNames"),
                        registeredAt: new Date().toISOString()
                    });
                    localStorage.setItem("igz-registrations", JSON.stringify(registrations));
                    formMessage.textContent = "Your team was saved successfully in this browser.";
                    teamRegistration.reset();
                } catch (storageError) {
                    formMessage.textContent = "Could not reach the server or save the registration.";
                }
            } finally {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }
        });
    }

});
