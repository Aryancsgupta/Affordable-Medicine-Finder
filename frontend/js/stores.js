// Map initialization reference variable (Global scope mein rakha gaya hai)
let map;
// Markers ko store karne ke liye global array
let markers = [];

// Store list (Global scope mein rakha gaya hai taaki har function use kar sake)
const FALLBACK_STORES = [
    { storeName: "Shri Krishna Medical", address: "Ajhai Khurd, Mathura", lat: 27.5610, lng: 77.5855 },
    { storeName: "Om Shanti Medical Store", address: "NH2, near GLA University, Mathura", lat: 27.6045, lng: 77.6473 },
    { storeName: "Apollo Pharmacy", address: "GLA Campus, Mathura", lat: 27.6010, lng: 77.6490 },
    { storeName: "gupta dawa khanaaa", address: "abhi store mathura", lat: 27.4950, lng: 77.6750 },
    { storeName: "Abhishekkk", address: "Abhi Medical Store, Radha Complex, Highway Road, Mathura, UP 281001", lat: 27.5020, lng: 77.6690 },
    { storeName: "YASH MEDICOSE", address: "Pharmacy - Block Road, Saheed Smarak ke pass, Mathura", lat: 27.4870, lng: 77.6780 },
    { storeName: "Test Pharmacy", address: "Test Address", lat: 27.5000, lng: 77.6800 },
    { storeName: "Shri Ram Medical store", address: "G L Bajaj, Mathura", lat: 27.5800, lng: 77.6350 },
];


// Marker lagane ke liye function
function addMarkersToMap(stores) {
    if (!map) return; // Agar map object available nahi hai toh return ho jao

    // Purane markers hatao
    markers.forEach(marker => marker.setMap(null));
    markers = [];

    const infoWindow = new google.maps.InfoWindow();

    stores.forEach(store => {
        // Sirf un stores ke liye marker lagao jinke pass coordinates hain
        if (store.lat && store.lng) {
            const marker = new google.maps.Marker({
                position: { lat: store.lat, lng: store.lng },
                map: map,
                title: store.storeName,
                icon: {
                    url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
                }
            });

            // Marker par click karne par store ka naam dikhane ke liye listener
            marker.addListener('click', () => {
                infoWindow.setContent(`
                    <div style="color: black;">
                        <strong>${store.storeName}</strong>
                        <br>${store.address}
                    </div>
                `);
                infoWindow.open(map, marker);
            });

            markers.push(marker);
        }
    });
}


// Map Initialization function (Google Maps API call karta hai is function ko)
function initMap() {
    const mathura = { lat: 27.4924, lng: 77.6737 }; // Fallback location (Mathura)

    // Map ko initialize karo
    map = new google.maps.Map(document.getElementById("map-container"), {
        center: mathura,
        zoom: 12,
    });
    
    console.log("Google Map Initialized.");

    // --- Live Location Code ---
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                map.setCenter(userLocation);
                map.setZoom(15); 
            },
            (error) => {
                console.log("Geolocation failed.");
            }
        );
    } 
    // --- End of Live Location Code ---

    // Map ko resize aur recenter karne ke liye 500ms delay (pichla height fix)
    setTimeout(() => {
        if (map) {
            google.maps.event.trigger(map, 'resize');
        }
    }, 500); 
    
    // CRITICAL FIX: Initial load aur markers ko display karna
    // performStoreSearch() ko call karo
    if (typeof performStoreSearch === 'function') {
        performStoreSearch(); 
    }
}


// performStoreSearch function ko Global scope mein define kiya gaya hai
async function performStoreSearch() {
    const searchInput = document.getElementById('store-search-input'); 
    const storeListContainer = document.getElementById('store-list'); 
    
    if (!searchInput || !storeListContainer) return;

    const query = searchInput.value.trim();
    const isSearching = query.length > 0;

    storeListContainer.innerHTML = '<div class="p-4 text-center" style="color: var(--color-text-muted);">Searching...</div>';

    try {
        // Filtering the fallback list for search results.
        const filteredStores = FALLBACK_STORES.filter(store => 
            store.storeName.toLowerCase().includes(query.toLowerCase()) || 
            store.address.toLowerCase().includes(query.toLowerCase())
        );
        
        // Display store list
        displayStores(filteredStores, isSearching);
        
        // CRITICAL FIX: Markers update karna
        addMarkersToMap(filteredStores); 

    } catch (error) {
        console.error("Store search failed:", error);
        displayStores(FALLBACK_STORES, false); // On error, show all stores
    }
}

// Store list display function (Existing logic)
function displayStores(stores, isSearching = false) {
    const storeListContainer = document.getElementById('store-list');
    if (!storeListContainer) return;
    
    storeListContainer.innerHTML = ''; 
    
    if (!stores || stores.length === 0) {
        storeListContainer.innerHTML = `
            <div class="p-4 text-center">
                <h4 class="fw-bold" style="color: var(--text-color);">No Results Found</h4>
                <p style="color: var(--color-text-muted);">There are no stores matching your search criteria.</p>
            </div>
        `;
        return;
    }

    stores.forEach(store => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'store-list-item'; 
        
        itemDiv.innerHTML = `
            <h4 class="store-name">${store.storeName}</h4>
            <p class="store-address">${store.address}</p>
        `;
        storeListContainer.appendChild(itemDiv);
    });
}


document.addEventListener('DOMContentLoaded', () => {
    // --- Store Registration Logic ---
    const storeRegisterForm = document.getElementById('store-register-form');
    if (storeRegisterForm) {
        storeRegisterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            // ... (Your store registration form processing logic) ...
        });
    }
    
    // Search input event listener ko DOMContentLoaded ke andar rakha gaya hai
    const searchInput = document.getElementById('store-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', performStoreSearch);
    }
    
    // initMap function ko window scope mein rakha gaya hai taaki Google Maps API use kar sake
    window.initMap = initMap;
});