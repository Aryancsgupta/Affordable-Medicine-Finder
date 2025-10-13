const loadTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    const themeIcon = document.getElementById('theme-icon');
    const body = document.body;
    
    // Safety check for body
    if (!body) return;

    if (savedTheme === 'dark') {
        body.classList.add('dark-theme');
        if (themeIcon) {
            // FIX: Dark mode mein SUN icon dikhao (to toggle to light)
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun'); 
        }
    } else {
        body.classList.remove('dark-theme');
        if (themeIcon) {
            // FIX: Light mode mein MOON icon dikhao (to toggle to dark)
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon'); 
        }
    }
};

const toggleTheme = () => {
    const body = document.body;
    if (!body) return;

    if (body.classList.contains('dark-theme')) {
        body.classList.remove('dark-theme');
        localStorage.setItem('theme', 'light');
    } else {
        body.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark');
    }
    // Theme toggle hone ke baad, icon aur state ko update karne ke liye loadTheme ko call karo
    loadTheme();
};

// =========================================================================
// DOMContentLoaded - Main Execution Block
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Navbar ke login/logout state ko handle karna
    const navActions = document.getElementById('nav-actions');
    const userInfo = localStorage.getItem('userInfo');

    if (navActions) {
        if (userInfo) {
            const { name } = JSON.parse(userInfo);
            navActions.innerHTML = `
                <button id="theme-toggle" class="btn btn-sm me-3" style="background: none; border: none; color: var(--text-color);">
                    <i class="fas fa-sun" id="theme-icon"></i>
                </button>
                <a href="cart.html" class="me-3"><i class="fas fa-shopping-cart"></i> Cart</a>
                <span class="navbar-text me-3">Welcome, ${name}</span>
                <button id="logout-btn" class="btn btn-outline-danger btn-sm">Logout</button>
            `;
            const logoutBtn = document.getElementById('logout-btn');
            if(logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    localStorage.removeItem('userInfo');
                    window.location.reload();
                });
            }
        } else {
            navActions.innerHTML = `
                <button id="theme-toggle" class="btn btn-sm me-3" style="background: none; border: none; color: var(--text-color);">
                    <i class="fas fa-sun" id="theme-icon"></i>
                </button>
                <a href="cart.html" class="me-3"><i class="fas fa-shopping-cart"></i> Cart</a>
                <a href="auth.html"><i class="fas fa-user-circle"></i> Sign in</a>
            `;
        }
    }

    // Theme Toggle Event Listener
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', toggleTheme);
    }
    
    // FIX: Initial theme load must be done AFTER navActions.innerHTML is set, 
    // so that the themeIcon element is available in the DOM.
    loadTheme();
});


// =========================================================================
// HOMEPAGE SPECIFIC LOGIC (SEARCH, SORT, etc.)
// =========================================================================
// NOTE: Make sure these elements exist on the page where main.js is loaded,
// otherwise this code section may throw errors or behave unexpectedly.

const medicineNameInput = document.getElementById('medicine-name');
const resultsSection = document.getElementById('results-section');
const resultsList = document.getElementById('results-list');
const resultsHeading = document.getElementById('results-heading');
const sortLowToHighBtn = document.getElementById('sort-low-to-high');
const sortHighToLowBtn = document.getElementById('sort-high-to-low');

let currentResultsData = []; 

// Page load hote hi user ki location lena
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        (position) => {
            // Location mil gayi (Abhi use nahi ho rahi)
        },
        () => {
            // Error handling
        }
    );
}

// Search bar mein 'Enter' dabane par search karna
// ✅ SAFETY CHECK: Yeh code tabhi chalega jab search bar page par hoga
if (medicineNameInput) {
    medicineNameInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            performSearch();
        }
    });
}

async function performSearch() {
    const medicineName = medicineNameInput.value.trim();
    if (!medicineName) return;
    
    const fixedLat = 27.6045; 
    const fixedLng = 77.6473; 
    const cacheBuster = new Date().getTime();

    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
    resultsHeading.textContent = `Showing results for "${medicineName}"`;
    resultsList.innerHTML = '<div class="loader"></div>';

    try {
        const [storesRes, medsRes] = await Promise.all([
            fetch(`http://localhost:5000/api/stores/nearby?lat=${fixedLat}&lng=${fixedLng}&radius=20&_=${cacheBuster}`),
            fetch(`http://localhost:5000/api/medicines/nearby?name=${medicineName}&lat=${fixedLat}&lng=${fixedLng}&_=${cacheBuster}`)
        ]);

        if (!storesRes.ok || !medsRes.ok) throw new Error('Network response was not ok');

        const allNearbyStores = await storesRes.json();
        const medicinesFound = await medsRes.json();
        
        const medicineMap = new Map();
        medicinesFound.forEach(med => {
            medicineMap.set(med.store._id.toString(), { price: med.price, inStock: true }); 
        });
        
        currentResultsData = allNearbyStores.map(store => {
            const medData = medicineMap.get(store._id.toString()); 
            return {
                storeName: store.storeName,
                address: store.address,
                price: medData ? medData.price : Infinity, 
                inStock: !!medData, 
            };
        });
        displayResults(currentResultsData);

    } catch (error) {
        console.error(error);
        resultsList.innerHTML = '<p class="text-danger text-center">Failed to fetch results.</p>';
    }
}

function displayResults(results) {
    if (!resultsList) return; // Safety check
    resultsList.innerHTML = '';
    
    const inStockResults = results.filter(item => item.inStock).sort((a, b) => a.price - b.price);
    const outOfStockResults = results.filter(item => !item.inStock).sort((a, b) => a.storeName.localeCompare(b.storeName));
    const finalResults = [...inStockResults, ...outOfStockResults];

    if (finalResults.length === 0) {
        resultsList.innerHTML = '<p class="text-center text-muted">No pharmacies found.</p>';
        return;
    }
    
    finalResults.forEach(item => {
        const card = document.createElement('div');
        card.className = 'result-card';
        let priceHtml = item.inStock 
            ? `<span class="price">₹${item.price.toFixed(2)}</span>`
            // NOTE: Per your CSS, .stock-status and .text-danger will style this.
            : `<span class="stock-status text-danger">Out of Stock</span>`;
        card.innerHTML = `<div class="store-info"><h5>${item.storeName}</h5><p>${item.address}</p></div><div class="price-info text-end">${priceHtml}</div>`;
        resultsList.appendChild(card);
    });
    
    if (typeof attachAddToCartListeners === 'function') {
        attachAddToCartListeners();
    }
}

// Sorting buttons ke liye event listeners
// ✅ SAFETY CHECK: Yeh code tabhi chalega jab sort buttons page par honge
if (sortLowToHighBtn) {
    sortLowToHighBtn.addEventListener('click', () => {
        const sortableData = currentResultsData.filter(item => item.inStock);
        const outOfStock = currentResultsData.filter(item => !item.inStock);
        const sorted = [...sortableData].sort((a, b) => a.price - b.price);
        displayResults([...sorted, ...outOfStock]);
    });
}

if (sortHighToLowBtn) {
    sortHighToLowBtn.addEventListener('click', () => {
        const sortableData = currentResultsData.filter(item => item.inStock);
        const outOfStock = currentResultsData.filter(item => !item.inStock);
        const sorted = [...sortableData].sort((a, b) => b.price - a.price);
        displayResults([...sorted, ...outOfStock]);
    });
}