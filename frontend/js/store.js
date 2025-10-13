document.addEventListener('DOMContentLoaded', () => {
    // === 1. Store Registration Logic (Aapka Existing Code) ===
    const storeRegisterForm = document.getElementById('store-register-form');

    if (storeRegisterForm) {
        storeRegisterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // NOTE: Aapke HTML mein IDs check karein. Agar IDs alag hain (e.g., store-email-reg), toh yahan change karein.
            const storeName = document.getElementById('storeName').value;
            const email = document.getElementById('store-email-reg').value; // Assuming ID is 'store-email-reg' from your HTML snippet
            const password = document.getElementById('store-password-reg').value; // Assuming ID is 'store-password-reg'
            const address = document.getElementById('address').value;
            // Lat/Lng fields registration form mein nahi hain, to unhe skip kar raha hoon.
            // Agar aap registration form mein lat/lng fields use kar rahe hain, to unki IDs 'lat' aur 'lng' honi chahiye.
            // For now, setting dummy values if fields are missing:
            const latElement = document.getElementById('lat');
            const lngElement = document.getElementById('lng');
            const lat = latElement ? parseFloat(latElement.value) : 27.6045; // Default Mathura lat
            const lng = lngElement ? parseFloat(lngElement.value) : 77.6473; // Default Mathura lng


            const formData = {
                storeName,
                email,
                password,
                address,
                coordinates: { lat, lng }
            };

            try {
                const res = await fetch('http://localhost:5000/api/stores/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const data = await res.json();

                if (data.token) {
                    alert('Pharmacy registered successfully! Please login.');
                    window.location.href = 'index.html'; 
                } else {
                    alert(data.message || 'Registration failed.');
                }
            } catch (err) {
                console.error(err);
                alert('An error occurred during registration.');
            }
        });
    }

    // =================================================================
    // === 2. Store Locator Search Logic (New Code for stores.html) ===
    // =================================================================
    const searchInput = document.getElementById('store-search-input'); 
    const storeListContainer = document.getElementById('store-list-container'); 
    
    // Safety check for Store Locator Page elements
    if (searchInput && storeListContainer) {

        // Function to display stores on the map list
        function displayStores(stores) {
            storeListContainer.innerHTML = ''; // Clear previous results
            
            if (stores.length === 0) {
                // FIX: No results found message display
                storeListContainer.innerHTML = `
                    <div class="p-4 text-center">
                        <h4 class="fw-bold" style="color: var(--text-color);">No Results Found</h4>
                        <p style="color: var(--color-text-muted);">Could not find any stores matching your search.</p>
                    </div>
                `;
                return;
            }

            stores.forEach(store => {
                // Assuming you want the strip effect here too.
                // We'll use dummy logic for in-stock/out-of-stock for demonstration.
                const isAvailable = store.isAvailable; // Use actual availability status
                
                const itemDiv = document.createElement('div');
                itemDiv.className = 'store-list-item'; 
                itemDiv.classList.add(isAvailable ? 'in-stock' : 'out-of-stock');
                
                itemDiv.innerHTML = `
                    <h4 class="store-name">${store.storeName}</h4>
                    <p class="store-address">${store.address}</p>
                `;
                storeListContainer.appendChild(itemDiv);
            });
            
            // NOTE: Agar aap map ko update kar rahe hain, toh yahan map rendering ka code aayega.
        }

        async function performStoreSearch(query) {
            if (!query.trim()) {
                // Empty search, show all or default message
                storeListContainer.innerHTML = '<div class="p-4 text-center" style="color: var(--color-text-muted);">Start typing to search for nearby pharmacies.</div>';
                return;
            }

            storeListContainer.innerHTML = '<div class="p-4 text-center" style="color: var(--color-text-muted);">Searching...</div>';

            // Fixed dummy coordinates (Mathura) for searching nearby stores
            const fixedLat = 27.6045; 
            const fixedLng = 77.6473; 
            const radius = 50; // Search within 50km radius
            const cacheBuster = new Date().getTime();

            try {
                // API call to search stores by name/address and location
                const url = `http://localhost:5000/api/stores/search?query=${query}&lat=${fixedLat}&lng=${fixedLng}&radius=${radius}&_=${cacheBuster}`;
                
                const res = await fetch(url);
                if (!res.ok) throw new Error('Network response was not ok');

                const storesFound = await res.json();
                
                // IMPORTANT: Yahaan par har store object mein 'isAvailable' field hona chahiye.
                // Agar aapka API 'isAvailable' nahi bhejta, toh aapko dummy field set karna padega 
                // ya is 'isAvailable' line ko hatana padega.
                const storesWithStatus = storesFound.map(store => ({
                    ...store,
                    isAvailable: true // Assuming store list API only returns available stores or setting true/false based on your backend logic
                }));

                displayStores(storesWithStatus);

            } catch (error) {
                console.error("Store search failed:", error);
                storeListContainer.innerHTML = '<div class="p-4 text-center text-danger">Failed to connect to search service.</div>';
            }
        }

        // Event listener for continuous searching as the user types
        searchInput.addEventListener('input', (e) => {
            // Thoda delay de sakte hain (debounce) to avoid too many API calls, but for now, simple input works.
            performStoreSearch(e.target.value);
        });
        
        // Initial call to show default message on load
        performStoreSearch(''); 
    }
});