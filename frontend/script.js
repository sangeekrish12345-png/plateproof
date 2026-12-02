
/* ==========================================
   PLATEPROOF - NEW APPLICATION
   USER SIDE + HOTEL SIDE + MAP + HYPE
========================================== */

// 1. NEW DEMONSTRATION RESTAURANT DATA

let restaurants = [
    {
        id: 101,
        name: "The Ember Room",
        cuisine: "Continental",
        address: "Indiranagar, Bengaluru",
        price: 650,
        rating: 4.8,
        hype: 96,
        type: "viral",
        open: true,
        lat: 12.9784,
        lng: 77.6408,
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700",
        description: "Modern dining with an exciting menu."
    },
    {
        id: 102,
        name: "Miso & More",
        cuisine: "Japanese",
        address: "Koramangala, Bengaluru",
        price: 850,
        rating: 4.7,
        hype: 89,
        type: "rising",
        open: true,
        lat: 12.9352,
        lng: 77.6245,
        image: "https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=700",
        description: "Japanese-inspired food and flavours."
    },
    {
        id: 103,
        name: "Little Leaf Cafe",
        cuisine: "Cafe",
        address: "Jayanagar, Bengaluru",
        price: 280,
        rating: 4.6,
        hype: 91,
        type: "hidden",
        open: true,
        lat: 12.9250,
        lng: 77.5838,
        image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=700",
        description: "A quiet neighbourhood cafe."
    },
    {
        id: 104,
        name: "Saffron Stories",
        cuisine: "North Indian",
        address: "MG Road, Bengaluru",
        price: 750,
        rating: 4.9,
        hype: 94,
        type: "viral",
        open: true,
        lat: 12.9758,
        lng: 77.6060,
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700",
        description: "An elevated Indian dining experience."
    },
    {
        id: 105,
        name: "Dosa District",
        cuisine: "South Indian",
        address: "Basavanagudi, Bengaluru",
        price: 220,
        rating: 4.7,
        hype: 85,
        type: "budget",
        open: false,
        lat: 12.9416,
        lng: 77.5685,
        image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700",
        description: "Traditional South Indian favourites."
    },
    {
        id: 106,
        name: "Olive House",
        cuisine: "Italian",
        address: "HSR Layout, Bengaluru",
        price: 520,
        rating: 4.5,
        hype: 79,
        type: "hidden",
        open: true,
        lat: 12.9116,
        lng: 77.6389,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=700",
        description: "Comfort food with a modern touch."
    }
];


// 2. APPLICATION STATE

let activeRole = "user";
let activeHype = "all";
let savedRestaurants = new Set();
let selectedRestaurant = null;
let userPosition = null;

let menuItems = [
    {
        id: 1,
        name: "Signature House Special",
        price: 280,
        category: "Main course",
        availability: "Available"
    },
    {
        id: 2,
        name: "Seasonal Dessert",
        price: 150,
        category: "Dessert",
        availability: "Available"
    }
];


// 3. HELPER FUNCTIONS

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function money(value) {
    return "₹" + Number(value).toLocaleString("en-IN");
}

function distanceBetween(lat1, lon1, lat2, lon2) {
    const R = 6371;

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;

    return 2 * R * Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
    );
}

function notify(message) {
    const toast = document.createElement("div");

    toast.textContent = message;
    toast.style.cssText = `
        position:fixed;
        bottom:25px;
        left:50%;
        transform:translateX(-50%);
        background:#171713;
        color:white;
        padding:13px 20px;
        border-radius:7px;
        font-size:11px;
        z-index:2000;
        box-shadow:0 5px 20px #0003;
    `;

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 2200);
}


// 4. SWITCH BETWEEN USER AND HOTEL

document.querySelectorAll(".role-btn").forEach(button => {

    button.addEventListener("click", () => {

        activeRole = button.dataset.role;

        document.querySelectorAll(".role-btn").forEach(btn => {
            btn.classList.toggle("active", btn === button);
        });

        document.getElementById("userView").hidden =
            activeRole !== "user";

        document.getElementById("hotelView").hidden =
            activeRole !== "hotel";

        if (activeRole === "user") {
            setTimeout(() => map.invalidateSize(), 150);
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});


// 5. INITIALISE THE MAP

const map = L.map("map").setView(
    [12.9716, 77.5946],
    12
);

L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }
).addTo(map);

const markerLayer = L.layerGroup().addTo(map);

const markers = new Map();

function markerIcon(restaurant) {

    let markerClass = "custom-marker";

    if (restaurant.type === "hidden") {
        markerClass += " marker-hidden";
    } else if (restaurant.type === "budget") {
        markerClass += " marker-popular";
    }

    return L.divIcon({
        className: "",
        html: `
            <div class="${markerClass}">
                <span>${restaurant.hype}</span>
            </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36]
    });

}


// 6. MAP MARKERS

function updateMap(items) {

    markerLayer.clearLayers();
    markers.clear();

    items.forEach(restaurant => {

        const marker = L.marker(
            [restaurant.lat, restaurant.lng],
            { icon: markerIcon(restaurant) }
        );

        marker.bindPopup(`
            <strong>${escapeHTML(restaurant.name)}</strong>
            <br>
            ${escapeHTML(restaurant.cuisine)}
            <br>
            <b>Hype: ${restaurant.hype}/100</b>
        `);

        marker.addTo(markerLayer);

        marker.on("click", () => {
            highlightRestaurant(restaurant.id);
        });

        markers.set(restaurant.id, marker);

    });

}

function highlightRestaurant(id) {

    document.querySelectorAll(".restaurant-card").forEach(card => {

        card.classList.toggle(
            "selected",
            Number(card.dataset.id) === id
        );

    });

}

function focusRestaurant(id) {

    const restaurant = restaurants.find(item => item.id === id);

    if (!restaurant) return;

    map.flyTo(
        [restaurant.lat, restaurant.lng],
        15,
        { duration: 0.8 }
    );

    const marker = markers.get(id);

    if (marker) {
        setTimeout(() => marker.openPopup(), 500);
    }

    highlightRestaurant(id);

}


// 7. FILTER RESTAURANTS

function getFilteredRestaurants() {

    const query = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    const budget = document.getElementById("budgetFilter").value;

    const distance = document.getElementById("distanceFilter").value;

    const openOnly = document.getElementById("openFilter").checked;

    const savedOnly = document.getElementById("savedButton")
        .classList.contains("show-saved");

    let results = restaurants.filter(restaurant => {

        const matchesSearch = [
            restaurant.name,
            restaurant.cuisine,
            restaurant.address,
            restaurant.description
        ].join(" ").toLowerCase().includes(query);

        const matchesHype =
            activeHype === "all" ||
            (activeHype === "top" && restaurant.rating >= 4.7) ||
            (activeHype === "budget" && restaurant.price <= 300) ||
            restaurant.type === activeHype;

        let matchesBudget = true;

        if (budget === "low") {
            matchesBudget = restaurant.price < 300;
        }

        if (budget === "mid") {
            matchesBudget =
                restaurant.price >= 300 &&
                restaurant.price <= 700;
        }

        if (budget === "high") {
            matchesBudget = restaurant.price > 700;
        }

        const matchesOpen =
            !openOnly || restaurant.open;

        let matchesDistance = true;

        if (distance !== "all" && userPosition) {

            const km = distanceBetween(
                userPosition.lat,
                userPosition.lng,
                restaurant.lat,
                restaurant.lng
            );

            matchesDistance = km <= Number(distance);

        }

        const matchesSaved =
            !savedOnly || savedRestaurants.has(restaurant.id);

        return matchesSearch &&
            matchesHype &&
            matchesBudget &&
            matchesOpen &&
            matchesDistance &&
            matchesSaved;

    });

    const sort = document.getElementById("sortFilter").value;

    if (sort === "rating") {
        results.sort((a, b) => b.rating - a.rating);
    } else if (sort === "price") {
        results.sort((a, b) => a.price - b.price);
    } else {
        results.sort((a, b) => b.hype - a.hype);
    }

    return results;

}


// 8. DISPLAY RESTAURANTS

function renderRestaurants() {

    const results = getFilteredRestaurants();

    const list = document.getElementById("restaurantList");

    list.innerHTML = "";

    document.getElementById("noResults").hidden =
        results.length !== 0;

    results.forEach(restaurant => {

        const saved = savedRestaurants.has(restaurant.id);

        const card = document.createElement("article");

        card.className = "restaurant-card";
        card.dataset.id = restaurant.id;

        card.innerHTML = `

            <img
                src="${escapeHTML(restaurant.image)}"
                alt="${escapeHTML(restaurant.name)}"
                loading="lazy"
            >

            <div class="restaurant-info">

                <div class="restaurant-meta">

                    <span class="restaurant-type">
                        ${escapeHTML(restaurant.cuisine.toUpperCase())}
                    </span>

                    <span class="restaurant-rating">
                        ★ ${restaurant.rating}
                    </span>

                </div>

                <h3>${escapeHTML(restaurant.name)}</h3>

                <p>${escapeHTML(restaurant.address)}</p>

                <p>
                    ${money(restaurant.price)} for two
                    · ${restaurant.open ? "Open" : "Closed"}
                </p>

                <div class="restaurant-bottom">

                    <span class="hype-score">
                        HYPE ${restaurant.hype}
                    </span>

                    <div class="restaurant-actions">

                        <button class="save-restaurant"
                            data-save="${restaurant.id}"
                            aria-label="Save restaurant">
                            ${saved ? "♥" : "♡"}
                        </button>

                        <button data-map="${restaurant.id}">
                            View map ↗
                        </button>

                    </div>

                </div>

            </div>
        `;

        list.appendChild(card);

    });

    updateMap(results);

}


// 9. HYPE FILTER BUTTONS

document.querySelectorAll(".hype-chip").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".hype-chip").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        activeHype = button.dataset.hype;

        renderRestaurants();

    });

});


// 10. SEARCH AND FILTER EVENTS

document.getElementById("searchBtn").addEventListener(
    "click",
    renderRestaurants
);

document.getElementById("searchInput").addEventListener(
    "input",
    renderRestaurants
);

document.getElementById("budgetFilter").addEventListener(
    "change",
    renderRestaurants
);

document.getElementById("distanceFilter").addEventListener(
    "change",
    renderRestaurants
);

document.getElementById("openFilter").addEventListener(
    "change",
    renderRestaurants
);

document.getElementById("sortFilter").addEventListener(
    "change",
    renderRestaurants
);


// 11. RESTAURANT CARD ACTIONS

document.getElementById("restaurantList").addEventListener(
    "click",
    event => {

        const saveButton = event.target.closest("[data-save]");

        const mapButton = event.target.closest("[data-map]");

        if (saveButton) {

            const id = Number(saveButton.dataset.save);

            if (savedRestaurants.has(id)) {

                savedRestaurants.delete(id);

                notify("Removed from saved places");

            } else {

                savedRestaurants.add(id);

                notify("Restaurant saved ♥");

            }

            saveButton.textContent =
                savedRestaurants.has(id) ? "♥" : "♡";

            renderRestaurants();

            return;
        }

        if (mapButton) {

            focusRestaurant(Number(mapButton.dataset.map));

            return;

        }

        const card = event.target.closest(".restaurant-card");

        if (card) {
            focusRestaurant(Number(card.dataset.id));
        }

    }
);


// 12. SAVED RESTAURANTS

document.getElementById("savedButton").addEventListener(
    "click",
    event => {

        const button = event.currentTarget;

        button.classList.toggle("show-saved");

        notify(
            button.classList.contains("show-saved")
                ? "Showing saved restaurants"
                : "Showing all restaurants"
        );

        renderRestaurants();

    }
);


// 13. RESET FILTERS

document.getElementById("resetFilters").addEventListener(
    "click",
    () => {

        document.getElementById("searchInput").value = "";
        document.getElementById("budgetFilter").value = "all";
        document.getElementById("distanceFilter").value = "all";
        document.getElementById("openFilter").checked = false;
        document.getElementById("savedButton")
            .classList.remove("show-saved");

        activeHype = "all";

        document.querySelectorAll(".hype-chip").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.hype === "all"
            );
        });

        renderRestaurants();

    }
);


// 14. USER LOCATION

document.getElementById("locateButton").addEventListener(
    "click",
    () => {

        if (!navigator.geolocation) {
            notify("Location is not supported by this browser.");
            return;
        }

        notify("Requesting your location...");

        navigator.geolocation.getCurrentPosition(

            position => {

                userPosition = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };

                map.flyTo(
                    [userPosition.lat, userPosition.lng],
                    14
                );

                L.circleMarker(
                    [userPosition.lat, userPosition.lng],
                    {
                        radius: 9,
                        color: "#7956e8",
                        fillColor: "#7956e8",
                        fillOpacity: 0.8
                    }
                ).addTo(map)
                 .bindPopup("Your current location");

                renderRestaurants();

                notify("Your location is updated.");

            },

            () => {
                notify("Location unavailable. Check browser permission.");
            },

            { enableHighAccuracy: true, timeout: 10000 }
        );

    }
);


// 15. HOTEL DASHBOARD NAVIGATION

function openOwnerPanel(panel) {

    document.querySelectorAll(".owner-panel").forEach(section => {

        section.hidden = section.id !== `panel-${panel}`;

    });

    document.querySelectorAll(".owner-nav").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.panel === panel
        );

    });

    const titles = {
        overview: "Overview",
        listing: "My listing",
        menu: "Menu manager",
        reviews: "Customer reviews",
        performance: "Performance"
    };

    document.getElementById("ownerTitle").textContent =
        titles[panel] || "Overview";

}

document.querySelectorAll(".owner-nav").forEach(button => {

    button.addEventListener("click", () => {
        openOwnerPanel(button.dataset.panel);
    });

});

document.querySelectorAll("[data-go]").forEach(button => {

    button.addEventListener("click", () => {
        openOwnerPanel(button.dataset.go);
    });

});


// 16. RESTAURANT DETAILS FORM

document.getElementById("restaurantForm").addEventListener(
    "submit",
    event => {

        event.preventDefault();

        const form = new FormData(event.currentTarget);

        const name = form.get("name").trim();
        const cuisine = form.get("cuisine");
        const address = form.get("address").trim();
        const price = Number(form.get("price"));
        const lat = Number(form.get("lat"));
        const lng = Number(form.get("lng"));

        if (!name || !cuisine || !address || price <= 0) {
            notify("Please enter valid restaurant details.");
            return;
        }

        if (!Number.isFinite(lat) || !Number.isFinite(lng) ||
            lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            notify("Please enter valid map coordinates.");
            return;
        }

        notify("Restaurant details updated in this demo.");

    }
);


// 17. ADD RESTAURANT DIALOG

const dialog = document.getElementById("addRestaurantDialog");

document.getElementById("addRestaurantButton").addEventListener(
    "click",
    () => dialog.showModal()
);

document.getElementById("closeDialog").addEventListener(
    "click",
    () => dialog.close()
);

document.getElementById("newRestaurantForm").addEventListener(
    "submit",
    event => {

        event.preventDefault();

        const form = new FormData(event.currentTarget);

        const name = form.get("name").trim();
        const cuisine = form.get("cuisine");
        const address = form.get("address").trim();
        const price = Number(form.get("price"));

        if (!name || !cuisine || !address || price <= 0) {
            notify("Please complete all fields.");
            return;
        }

        // Coordinates are a temporary demo position.
        // The owner must set the actual location before publishing.

        const newRestaurant = {
            id: Date.now(),
            name,
            cuisine,
            address,
            price,
            rating: 0,
            hype: 0,
            type: "rising",
            open: false,
            lat: 12.9716,
            lng: 77.5946,
            image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700",
            description: "New restaurant listing awaiting verification."
        };

        restaurants.unshift(newRestaurant);

        event.currentTarget.reset();

        dialog.close();

        notify("New demo listing created!");

        renderRestaurants();

        openOwnerPanel("listing");

    }
);


// 18. MENU MANAGER

function renderMenu() {

    const list = document.getElementById("menuList");

    list.innerHTML = "";

    if (menuItems.length === 0) {
        list.innerHTML = "<p>No menu items added yet.</p>";
        return;
    }

    menuItems.forEach(item => {

        const row = document.createElement("div");

        row.className = "menu-item";

        row.innerHTML = `

            <div>
                <strong>${escapeHTML(item.name)}</strong>
                <small>
                    ${escapeHTML(item.category)}
                    · ${escapeHTML(item.availability)}
                    · ${money(item.price)}
                </small>
            </div>

            <button data-delete-menu="${item.id}">
                Remove
            </button>

        `;

        list.appendChild(row);

    });

}


// ADD MENU ITEM

document.getElementById("menuForm").addEventListener(
    "submit",
    event => {

        event.preventDefault();

        const form = new FormData(event.currentTarget);

        const name = form.get("dish").trim();
        const price = Number(form.get("price"));

        if (!name || price <= 0) {
            notify("Enter a valid dish and price.");
            return;
        }

        menuItems.push({
            id: Date.now(),
            name,
            price,
            category: form.get("category"),
            availability: form.get("availability")
        });

        event.currentTarget.reset();

        renderMenu();

        notify("Menu item added!");

    }
);


// DELETE MENU ITEM

document.getElementById("menuList").addEventListener(
    "click",
    event => {

        const button = event.target.closest("[data-delete-menu]");

        if (!button) return;

        const id = Number(button.dataset.deleteMenu);

        menuItems = menuItems.filter(item => item.id !== id);

        renderMenu();

        notify("Menu item removed.");

    }
);


// 19. INITIALISE APP

renderRestaurants();
renderMenu();

console.log("Plateproof new application started.");
