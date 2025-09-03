// parse params
const params = new URLSearchParams(window.location.search);
const medicineId = params.get('mid');
const lat = params.get('lat');
const lng = params.get('lng');

document.getElementById('resultsTitle').textContent = 'Search results';

async function loadResults() {
  if (!medicineId || !lat || !lng) {
    document.getElementById('resultsContainer').innerHTML = '<p>Missing search parameters.</p>';
    return;
  }
  try {
    document.getElementById('resultsContainer').innerHTML = '<p>Loading nearby pharmacies...</p>';
    const res = await fetch(`http://localhost:5000/api/medicines/nearby?medicineId=${medicineId}&lat=${lat}&lng=${lng}`);
    const data = await res.json();
    if (!data.data || data.data.length === 0) {
      document.getElementById('resultsContainer').innerHTML = '<p>No pharmacies found nearby with this medicine.</p>';
      return;
    }
    const html = data.data.map(d => `
      <div class="card" style="margin:12px 0;padding:12px;text-align:left;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-weight:700">${d.pharmacyName}</div>
            <div style="color:#6b7280;">${d.address} • ${d.phone}</div>
            <div style="color:#6b7280;margin-top:6px;">Distance: ${d.distanceKm} km</div>
          </div>
          <div style="text-align:right">
            <div style="color:#6b7280">MRP ₹${d.mrp ?? '-'}</div>
            <div style="font-size:20px;font-weight:700;color:#7c3aed">₹${d.sellingPrice ?? '-'}</div>
            <div style="margin-top:6px">
              ${d.stock > 0 ? `<span class="badge">In stock</span>` : `<span style="color:#ef4444">Out of stock</span>`}
            </div>
          </div>
        </div>
      </div>
    `).join('');
    document.getElementById('resultsContainer').innerHTML = html;
  } catch (e) {
    console.error(e);
    document.getElementById('resultsContainer').innerHTML = '<p>Error loading results.</p>';
  }
}

loadResults();
