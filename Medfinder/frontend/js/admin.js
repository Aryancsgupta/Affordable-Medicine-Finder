
const API_BASE = 'http://localhost:5000/api';
async function req(path, opts = {}) {
  const headers = opts.headers || {};
  if (localStorage.getItem('token')) headers['Authorization'] = 'Bearer ' + localStorage.getItem('token');
  const res = await fetch(API_BASE + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  if (!res.ok) {
    const err = await res.json().catch(()=>({}));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

let pharmacies = [];
let medicines = [];
let pharmacyIdToUse = null; 

async function loadInitial() {
  try {
  
    const pRes = await fetch('http://localhost:5000/api/health'); 
   
    document.getElementById('inventoryList').innerHTML = `
      <div style="padding:10px;">
        <p><b>Note:</b> For demo, use seed script. Default pharmacies inserted. To add inventory use the form below.</p>
        <div style="margin-top:10px;">
          <label>Pharmacy ID: <input id="pharmIdInput" style="width:300px" placeholder="paste pharmacy _id from DB or leave empty to use first seed"/></label>
        </div>
        <div style="margin-top:10px;">
          <label>Medicine ID: <input id="medIdInput" style="width:300px" placeholder="paste medicine _id from DB or use search"/></label>
        </div>
        <div style="margin-top:10px;">
          <label>MRP: <input id="mrpInput" style="width:120px" placeholder="eg 50"/></label>
          <label style="margin-left:8px">Selling: <input id="sellInput" style="width:120px" placeholder="eg 45"/></label>
          <label style="margin-left:8px">Qty: <input id="qtyInput" style="width:120px" placeholder="eg 20"/></label>
        </div>
        <div style="margin-top:10px;">
          <button id="saveInv" class="btn">Save Inventory</button>
        </div>
        <div style="margin-top:10px;color:#555;font-size:14px;">
          <p>Tip: Run backend seed to get sample pharmacies & medicines. Use MongoDB Atlas UI to copy _id values.</p>
        </div>
      </div>
    `;
    document.getElementById('saveInv').addEventListener('click', saveInv);
  } catch (e) {
    console.error(e);
  }
}

async function saveInv() {
  const pharmacyId = document.getElementById('pharmIdInput').value.trim();
  const medicineId = document.getElementById('medIdInput').value.trim();
  const mrp = Number(document.getElementById('mrpInput').value);
  const selling = Number(document.getElementById('sellInput').value);
  const qty = Number(document.getElementById('qtyInput').value);
  if (!pharmacyId || !medicineId) return alert('Provide pharmacyId and medicineId');
  try {
    await req('/admin/inventory', { method: 'POST', body: { pharmacyId, medicineId, mrp, sellingPrice: selling, stock: qty } });
    alert('Inventory saved (upsert)');
  } catch (e) {
    alert('Error: ' + e.message);
  }
}

document.addEventListener('DOMContentLoaded', loadInitial);
