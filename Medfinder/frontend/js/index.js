
document.getElementById('findBtn').addEventListener('click', async () => {
  const medName = document.getElementById('medName').value.trim();
  const locInput = document.getElementById('locationInput').value.trim();
  const searchMsg = document.getElementById('searchMsg');

  if (!medName) { searchMsg.textContent = 'Please enter medicine name'; return; }
  searchMsg.textContent = 'Searching...';

  try {
    
    const res = await fetch(`http://localhost:5000/api/medicines/search?q=${encodeURIComponent(medName)}`);
    const data = await res.json();
    if (!data.data || data.data.length === 0) {
      searchMsg.textContent = 'No medicine found in catalog';
      return;
    }
  
    const medicine = data.data[0];
    if (navigator.geolocation && !locInput) {
      searchMsg.textContent = 'Getting your location...';
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
    
        window.location.href = `results.html?mid=${medicine._id}&lat=${lat}&lng=${lng}`;
      }, (err) => {
        searchMsg.textContent = 'Geolocation denied. Enter location manually or allow location.';
      });
    } else {
      
      const defaultLat = 28.6315; const defaultLng = 77.2195;
      window.location.href = `results.html?mid=${medicine._id}&lat=${defaultLat}&lng=${defaultLng}`;
    }
  } catch (e) {
    console.error(e);
    searchMsg.textContent = e.message || 'Search failed';
  }
});
