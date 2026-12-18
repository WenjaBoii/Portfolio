
const tabs = document.querySelectorAll(".tab");
const content = document.getElementById("Portfolio_Content");

console.log("Script Working");
console.log("Tabs found:", tabs.length);
console.log("Content found:", content);

async function loadPage(page) {
    try {
        const response = await fetch(page);

        if (!response.ok) {
            throw new Error(`Page could not be loaded: ${response.status}`);
        }

        const html = await response.text();
        const previousPopup = document.querySelector(".Hero_Section > #ImagePopup");
        if (previousPopup) {
            previousPopup.remove();
        }

        content.innerHTML = html;
        content.scrollTop = 0;

        const tabPage = content.querySelector(".Tab_Page");
        if (tabPage) {
            tabPage.scrollTop = 0;
        }

        content.classList.remove("is-loading");

        // Set up popup after the page is loaded
        setupImagePopup();

        // Report images that failed to load
        content.querySelectorAll(".Image_Collection img").forEach(image => {
            image.addEventListener("error", () => {
                console.error("Image failed to load:", image.getAttribute("src"));
            });
        });

    } catch (error) {
        console.error(error);
        content.innerHTML = "<p>ERROR: Could not load page.</p>";
        content.classList.remove("is-loading");
    }
}

function interruptBootScreen() {
    const bootScreen = document.querySelector(".Boot_Screen");

    if (bootScreen) {
        bootScreen.classList.add("is-interrupted");
    }

    if (content) {
        content.classList.add("is-interrupted", "is-loading");
    }
}

function setupImagePopup() {
    const popup = content.querySelector("#ImagePopup");
    const popupImage = content.querySelector("#PopupImage");
    const closeButton = content.querySelector(".Popup_Close");

    if (!popup) {
        return;
    }

    if (!popupImage || !closeButton) {
        console.error("Popup elements not found in loaded page.");
        return;
    }

    const popupHost = document.querySelector(".Hero_Section");
    if (popupHost) {
        popupHost.appendChild(popup);
    }

    const images = content.querySelectorAll(".Image_Collection img");

    images.forEach(image => {
        image.addEventListener("click", () => {
            if (!image.complete || image.naturalWidth === 0) {
                console.error("Cannot open broken image:", image.getAttribute("src"));
                return;
            }

            popupImage.src = image.src;
            popupImage.alt = image.alt;
            popup.style.display = "flex";
        });
    });

    closeButton.onclick = () => {
        popup.style.display = "none";
        popupImage.removeAttribute("src");
    };

    popup.onclick = event => {
        if (event.target === popup) {
            popup.style.display = "none";
            popupImage.removeAttribute("src");
        }
    };
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        const popup = document.querySelector("#ImagePopup");
        const popupImage = document.querySelector("#PopupImage");

        if (popup) popup.style.display = "none";
        if (popupImage) popupImage.removeAttribute("src");
    }
});

tabs.forEach(tab => {
    tab.addEventListener("click", function(event) {
        event.preventDefault();

        interruptBootScreen();

        const page = this.getAttribute("href");

        tabs.forEach(item => item.classList.remove("active"));
        this.classList.add("active");

        loadPage(page);
    });
});
