const STORAGE_KEY = 'sanglier_dore_demo_v1';

const defaultState = {
  ingredients: [
    { id: 1, name: 'Farine', qty: 15 },
    { id: 2, name: 'Viande de sanglier', qty: 10 },
    { id: 3, name: 'Pommes de terre', qty: 12 },
    { id: 4, name: 'Miel', qty: 8 },
    { id: 5, name: 'Eau de source', qty: 20 }
  ],
  plats: [
    { id: 1, name: 'Ragoût de sanglier', price: 25, qty: 6 },
    { id: 2, name: 'Hydromel maison', price: 12, qty: 10 },
    { id: 3, name: 'Pain chaud', price: 5, qty: 8 }
  ],
  recettes: [
    {
      id: 1,
      name: 'Ragoût de sanglier',
      price: 25,
      ingredients: [
        { name: 'Viande de sanglier', qty: 1 },
        { name: 'Pommes de terre', qty: 2 },
        { name: 'Eau de source', qty: 1 }
      ]
    },
    {
      id: 2,
      name: 'Hydromel maison',
      price: 12,
      ingredients: [
        { name: 'Miel', qty: 1 },
        { name: 'Eau de source', qty: 1 }
      ]
    }
  ],
  menus: [
    {
      id: 1,
      name: 'Menu du Voyageur',
      price: 35,
      plats: ['Ragoût de sanglier', 'Hydromel maison']
    }
  ],
  employes: [
    { id: 1, name: 'Garrick', role: 'Tavernier' },
    { id: 2, name: 'Elara', role: 'Serveuse' }
  ],
  ventes: []
};

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultState);

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast show ${isError ? 'error' : ''}`;
  setTimeout(() => (toast.className = 'toast'), 2800);
}

// Navigation par onglets
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    renderAll();
  });
});

// Rendu global
function renderAll() {
  renderSellers();
  renderDashboard();
  renderComptoir();
  renderStock();
  renderRecettes();
  renderMenus();
  renderEmployes();
  renderHistorique();
}

function renderSellers() {
  const globalSeller = document.getElementById('global-seller');
  const filterSeller = document.getElementById('filter-seller');
  const prevGlobal = globalSeller.value;
  const prevFilter = filterSeller.value;

  globalSeller.innerHTML = state.employes
    .map(e => `<option value="${e.name}">${e.name} (${e.role})</option>`)
    .join('');

  filterSeller.innerHTML = `<option value="ALL">Tous les employés</option>` +
    state.employes.map(e => `<option value="${e.name}">${e.name}</option>`).join('');

  if (prevGlobal && state.employes.some(e => e.name === prevGlobal)) globalSeller.value = prevGlobal;
  if (prevFilter) filterSeller.value = prevFilter;
}

function renderDashboard() {
  const ca = state.ventes.reduce((sum, v) => sum + v.price, 0);
  const commissions = ca * 0.25;
  const lowIng = state.ingredients.filter(i => i.qty <= 3);
  const lowPlats = state.plats.filter(p => p.qty <= 3);

  document.getElementById('stat-ca').textContent = `${ca} Septims`;
  document.getElementById('stat-commissions').textContent = `${commissions.toFixed(2)} Septims`;
  document.getElementById('stat-ventes').textContent = state.ventes.length;
  document.getElementById('stat-alertes').textContent = lowIng.length + lowPlats.length;

  const alertesEl = document.getElementById('dashboard-alertes');
  const allAlerts = [
    ...lowIng.map(i => `<li class="low-stock">Ingrédient : ${i.name} (${i.qty} restants)</li>`),
    ...lowPlats.map(p => `<li class="low-stock">Plat : ${p.name} (${p.qty} restants)</li>`)
  ];
  alertesEl.innerHTML = allAlerts.length ? allAlerts.join('') : '<li>Aucune alerte de stock.</li>';

  const ventesEl = document.getElementById('dashboard-ventes');
  const lastVentes = state.ventes.slice(-5).reverse();
  ventesEl.innerHTML = lastVentes.length
    ? lastVentes.map(v => `<li><strong>${v.seller}</strong> a vendu <em>${v.item}</em> (${v.price} S) - <small>${v.date}</small></li>`).join('')
    : '<li>Aucune vente pour le moment.</li>';
}

function renderComptoir() {
  const platsEl = document.getElementById('comptoir-plats');
  platsEl.innerHTML = state.plats.map(p => `
    <div class="item-card">
      <div>
        <h4>${p.name}</h4>
        <p class="item-meta">Prix : ${p.price} Septims</p>
        <p class="item-meta ${p.qty <= 3 ? 'low-stock' : ''}">Stock : ${p.qty}</p>
      </div>
      <button class="btn" ${p.qty <= 0 ? 'disabled' : ''} onclick="sellPlat(${p.id})">
        ${p.qty > 0 ? 'Vendre' : 'Rupture'}
      </button>
    </div>
  `).join('');

  const menusEl = document.getElementById('comptoir-menus');
  menusEl.innerHTML = state.menus.map(m => `
    <div class="item-card">
      <div>
        <h4>${m.name}</h4>
        <p class="item-meta">Contient : ${m.plats.join(', ')}</p>
        <p class="item-meta">Prix : ${m.price} Septims</p>
      </div>
      <button class="btn" onclick="sellMenu(${m.id})">Vendre le menu</button>
    </div>
  `).join('');
}

window.sellPlat = function(platId) {
  const seller = document.getElementById('global-seller').value;
  if (!seller) return showToast('Sélectionnez un vendeur !', true);

  const plat = state.plats.find(p => p.id === platId);
  if (!plat || plat.qty <= 0) return showToast('Stock insuffisant !', true);

  plat.qty -= 1;
  state.ventes.push({
    date: new Date().toLocaleString('fr-FR'),
    seller,
    item: plat.name,
    type: 'Plat',
    price: plat.price,
    commission: +(plat.price * 0.25).toFixed(2)
  });

  saveState();
  renderAll();
  showToast(`${seller} a vendu ${plat.name} (+${(plat.price * 0.25).toFixed(2)} S)`);
};

window.sellMenu = function(menuId) {
  const seller = document.getElementById('global-seller').value;
  if (!seller) return showToast('Sélectionnez un vendeur !', true);

  const menu = state.menus.find(m => m.id === menuId);
  if (!menu) return;

  for (const platName of menu.plats) {
    const plat = state.plats.find(p => p.name === platName);
    if (!plat || plat.qty <= 0) {
      return showToast(`Rupture sur "${platName}" pour ce menu !`, true);
    }
  }

  for (const platName of menu.plats) {
    const plat = state.plats.find(p => p.name === platName);
    plat.qty -= 1;
  }

  state.ventes.push({
    date: new Date().toLocaleString('fr-FR'),
    seller,
    item: menu.name,
    type: 'Menu',
    price: menu.price,
    commission: +(menu.price * 0.25).toFixed(2)
  });

  saveState();
  renderAll();
  showToast(`${seller} a vendu ${menu.name} (+${(menu.price * 0.25).toFixed(2)} S)`);
};

// Stock
function renderStock() {
  document.getElementById('table-ingredients').innerHTML = state.ingredients.map(i => `
    <tr>
      <td>${i.name}</td>
      <td class="${i.qty <= 3 ? 'low-stock' : ''}">${i.qty}</td>
      <td>
        <button class="btn small secondary" onclick="changeIngQty(${i.id}, -1)">-1</button>
        <button class="btn small secondary" onclick="changeIngQty(${i.id}, 1)">+1</button>
        <button class="btn small danger" onclick="deleteIng(${i.id})">X</button>
      </td>
    </tr>
  `).join('');

  document.getElementById('table-plats').innerHTML = state.plats.map(p => `
    <tr>
      <td>${p.name}</td>
      <td>${p.price} S</td>
      <td class="${p.qty <= 3 ? 'low-stock' : ''}">${p.qty}</td>
      <td>
        <button class="btn small secondary" onclick="changePlatQty(${p.id}, -1)">-1</button>
        <button class="btn small secondary" onclick="changePlatQty(${p.id}, 1)">+1</button>
        <button class="btn small danger" onclick="deletePlat(${p.id})">X</button>
      </td>
    </tr>
  `).join('');
}

window.changeIngQty = (id, delta) => {
  const ing = state.ingredients.find(i => i.id === id);
  if (ing) {
    ing.qty = Math.max(0, ing.qty + delta);
    saveState();
    renderAll();
  }
};

window.deleteIng = (id) => {
  state.ingredients = state.ingredients.filter(i => i.id !== id);
  saveState();
  renderAll();
};

window.changePlatQty = (id, delta) => {
  const plat = state.plats.find(p => p.id === id);
  if (plat) {
    plat.qty = Math.max(0, plat.qty + delta);
    saveState();
    renderAll();
  }
};

window.deletePlat = (id) => {
  state.plats = state.plats.filter(p => p.id !== id);
  saveState();
  renderAll();
};

document.getElementById('form-ingredient').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('ing-name').value.trim();
  const qty = parseInt(document.getElementById('ing-qty').value, 10) || 0;
  const existing = state.ingredients.find(i => i.name.toLowerCase() === name.toLowerCase());

  if (existing) {
    existing.qty += qty;
  } else {
    state.ingredients.push({ id: Date.now(), name, qty });
  }
  e.target.reset();
  saveState();
  renderAll();
  showToast('Ingrédient mis à jour !');
});

document.getElementById('form-plat').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('plat-name').value.trim();
  const qty = parseInt(document.getElementById('plat-qty').value, 10) || 0;
  const price = parseInt(document.getElementById('plat-price').value, 10) || 1;
  const existing = state.plats.find(p => p.name.toLowerCase() === name.toLowerCase());

  if (existing) {
    existing.qty += qty;
    existing.price = price;
  } else {
    state.plats.push({ id: Date.now(), name, qty, price });
  }
  e.target.reset();
  saveState();
  renderAll();
  showToast('Plat mis à jour !');
});

// Recettes & Craft
function addRecetteIngredientRow() {
  const container = document.getElementById('recette-ingredients-list');
  const row = document.createElement('div');
  row.className = 'form-row';
  const options = state.ingredients.map(i => `<option value="${i.name}">${i.name}</option>`).join('');
  row.innerHTML = `
    <select class="rec-ing-name">${options}</select>
    <input type="number" class="rec-ing-qty" min="1" value="1" required>
    <button type="button" class="btn small danger" onclick="this.parentElement.remove()">Retirer</button>
  `;
  container.appendChild(row);
}

document.getElementById('btn-add-recette-ing').addEventListener('click', addRecetteIngredientRow);

document.getElementById('form-recette').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('recette-name').value.trim();
  const price = parseInt(document.getElementById('recette-price').value, 10) || 1;
  const rows = [...document.querySelectorAll('#recette-ingredients-list .form-row')];
  const ingredients = rows.map(r => ({
    name: r.querySelector('.rec-ing-name').value,
    qty: parseInt(r.querySelector('.rec-ing-qty').value, 10) || 1
  }));

  if (!ingredients.length) return showToast('Ajoutez au moins un ingrédient !', true);

  state.recettes.push({ id: Date.now(), name, price, ingredients });
  e.target.reset();
  document.getElementById('recette-ingredients-list').innerHTML = '';
  saveState();
  renderAll();
  showToast('Recette enregistrée !');
});

function renderRecettes() {
  document.getElementById('liste-recettes').innerHTML = state.recettes.map(r => `
    <div class="item-card">
      <div>
        <h4>${r.name}</h4>
        <p class="item-meta">Prix de vente : ${r.price} Septims</p>
        <p class="item-meta">Ingrédients : ${r.ingredients.map(i => `${i.qty}x ${i.name}`).join(', ')}</p>
      </div>
      <div style="display:flex; gap:0.5rem;">
        <button class="btn" onclick="craftRecette(${r.id})">Crafter (+1)</button>
        <button class="btn small danger" onclick="deleteRecette(${r.id})">X</button>
      </div>
    </div>
  `).join('');
}

window.craftRecette = function(id) {
  const rec = state.recettes.find(r => r.id === id);
  if (!rec) return;

  for (const req of rec.ingredients) {
    const ing = state.ingredients.find(i => i.name.toLowerCase() === req.name.toLowerCase());
    if (!ing || ing.qty < req.qty) {
      return showToast(`Pas assez de "${req.name}" !`, true);
    }
  }

  for (const req of rec.ingredients) {
    const ing = state.ingredients.find(i => i.name.toLowerCase() === req.name.toLowerCase());
    ing.qty -= req.qty;
  }

  const existingPlat = state.plats.find(p => p.name.toLowerCase() === rec.name.toLowerCase());
  if (existingPlat) {
    existingPlat.qty += 1;
    existingPlat.price = rec.price;
  } else {
    state.plats.push({ id: Date.now(), name: rec.name, price: rec.price, qty: 1 });
  }

  saveState();
  renderAll();
  showToast(`${rec.name} crafté et ajouté au stock !`);
};

window.deleteRecette = (id) => {
  state.recettes = state.recettes.filter(r => r.id !== id);
  saveState();
  renderAll();
};

// Menus
function renderMenus() {
  document.getElementById('menu-plats-checkboxes').innerHTML = state.plats.map(p => `
    <label><input type="checkbox" value="${p.name}"> ${p.name}</label>
  `).join('');

  document.getElementById('liste-menus').innerHTML = state.menus.map(m => `
    <div class="item-card">
      <div>
        <h4>${m.name}</h4>
        <p class="item-meta">Prix : ${m.price} Septims</p>
        <p class="item-meta">Plats : ${m.plats.join(', ')}</p>
      </div>
      <button class="btn small danger" onclick="deleteMenu(${m.id})">Supprimer</button>
    </div>
  `).join('');
}

document.getElementById('form-menu').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('menu-name').value.trim();
  const price = parseInt(document.getElementById('menu-price').value, 10) || 1;
  const plats = [...document.querySelectorAll('#menu-plats-checkboxes input:checked')].map(c => c.value);

  if (!plats.length) return showToast('Cochez au moins un plat !', true);

  state.menus.push({ id: Date.now(), name, price, plats });
  e.target.reset();
  saveState();
  renderAll();
  showToast('Menu créé !');
});

window.deleteMenu = (id) => {
  state.menus = state.menus.filter(m => m.id !== id);
  saveState();
  renderAll();
};

// Employés
function renderEmployes() {
  document.getElementById('table-employes').innerHTML = state.employes.map(e => {
    const ventesEmp = state.ventes.filter(v => v.seller === e.name);
    const total = ventesEmp.reduce((sum, v) => sum + v.price, 0);
    const comm = total * 0.25;
    return `
      <tr>
        <td>${e.name}</td>
        <td>${e.role}</td>
        <td>${ventesEmp.length}</td>
        <td>${total} Septims</td>
        <td><strong>${comm.toFixed(2)} Septims</strong></td>
        <td><button class="btn small danger" onclick="deleteEmploye(${e.id})">Renvoyer</button></td>
      </tr>
    `;
  }).join('');
}

document.getElementById('form-employe').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('emp-name').value.trim();
  const role = document.getElementById('emp-role').value.trim();
  state.employes.push({ id: Date.now(), name, role });
  e.target.reset();
  saveState();
  renderAll();
  showToast(`${name} a été embauché !`);
});

window.deleteEmploye = (id) => {
  state.employes = state.employes.filter(e => e.id !== id);
  saveState();
  renderAll();
};

// Historique
document.getElementById('filter-seller').addEventListener('change', renderHistorique);

function renderHistorique() {
  const filter = document.getElementById('filter-seller').value || 'ALL';
  const filtered = filter === 'ALL'
    ? state.ventes
    : state.ventes.filter(v => v.seller === filter);

  document.getElementById('table-historique').innerHTML = filtered.slice().reverse().map(v => `
    <tr>
      <td>${v.date}</td>
      <td>${v.seller}</td>
      <td>${v.item}</td>
      <td>${v.type}</td>
      <td>${v.price} S</td>
      <td>${v.commission} S</td>
    </tr>
  `).join('');
}

document.getElementById('btn-reset-data').addEventListener('click', () => {
  if (confirm('Réinitialiser toutes les données de démonstration ?')) {
    state = structuredClone(defaultState);
    saveState();
    renderAll();
    showToast('Données réinitialisées.');
  }
});

// Lancement initial
renderAll();const STORAGE_KEY = 'sanglier_dore_demo_v1';

const defaultState = {
  ingredients: [
    { id: 1, name: 'Farine', qty: 15 },
    { id: 2, name: 'Viande de sanglier', qty: 10 },
    { id: 3, name: 'Pommes de terre', qty: 12 },
    { id: 4, name: 'Miel', qty: 8 },
    { id: 5, name: 'Eau de source', qty: 20 }
  ],
  plats: [
    { id: 1, name: 'Ragoût de sanglier', price: 25, qty: 6 },
    { id: 2, name: 'Hydromel maison', price: 12, qty: 10 },
    { id: 3, name: 'Pain chaud', price: 5, qty: 8 }
  ],
  recettes: [
    {
      id: 1,
      name: 'Ragoût de sanglier',
      price: 25,
      ingredients: [
        { name: 'Viande de sanglier', qty: 1 },
        { name: 'Pommes de terre', qty: 2 },
        { name: 'Eau de source', qty: 1 }
      ]
    },
    {
      id: 2,
      name: 'Hydromel maison',
      price: 12,
      ingredients: [
        { name: 'Miel', qty: 1 },
        { name: 'Eau de source', qty: 1 }
      ]
    }
  ],
  menus: [
    {
      id: 1,
      name: 'Menu du Voyageur',
      price: 35,
      plats: ['Ragoût de sanglier', 'Hydromel maison']
    }
  ],
  employes: [
    { id: 1, name: 'Garrick', role: 'Tavernier' },
    { id: 2, name: 'Elara', role: 'Serveuse' }
  ],
  ventes: []
};

let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultState);

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast show ${isError ? 'error' : ''}`;
  setTimeout(() => (toast.className = 'toast'), 2800);
}

// Navigation par onglets
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    renderAll();
  });
});

// Rendu global
function renderAll() {
  renderSellers();
  renderDashboard();
  renderComptoir();
  renderStock();
  renderRecettes();
  renderMenus();
  renderEmployes();
  renderHistorique();
}

function renderSellers() {
  const globalSeller = document.getElementById('global-seller');
  const filterSeller = document.getElementById('filter-seller');
  const prevGlobal = globalSeller.value;
  const prevFilter = filterSeller.value;

  globalSeller.innerHTML = state.employes
    .map(e => `<option value="${e.name}">${e.name} (${e.role})</option>`)
    .join('');

  filterSeller.innerHTML = `<option value="ALL">Tous les employés</option>` +
    state.employes.map(e => `<option value="${e.name}">${e.name}</option>`).join('');

  if (prevGlobal && state.employes.some(e => e.name === prevGlobal)) globalSeller.value = prevGlobal;
  if (prevFilter) filterSeller.value = prevFilter;
}

function renderDashboard() {
  const ca = state.ventes.reduce((sum, v) => sum + v.price, 0);
  const commissions = ca * 0.25;
  const lowIng = state.ingredients.filter(i => i.qty <= 3);
  const lowPlats = state.plats.filter(p => p.qty <= 3);

  document.getElementById('stat-ca').textContent = `${ca} Septims`;
  document.getElementById('stat-commissions').textContent = `${commissions.toFixed(2)} Septims`;
  document.getElementById('stat-ventes').textContent = state.ventes.length;
  document.getElementById('stat-alertes').textContent = lowIng.length + lowPlats.length;

  const alertesEl = document.getElementById('dashboard-alertes');
  const allAlerts = [
    ...lowIng.map(i => `<li class="low-stock">Ingrédient : ${i.name} (${i.qty} restants)</li>`),
    ...lowPlats.map(p => `<li class="low-stock">Plat : ${p.name} (${p.qty} restants)</li>`)
  ];
  alertesEl.innerHTML = allAlerts.length ? allAlerts.join('') : '<li>Aucune alerte de stock.</li>';

  const ventesEl = document.getElementById('dashboard-ventes');
  const lastVentes = state.ventes.slice(-5).reverse();
  ventesEl.innerHTML = lastVentes.length
    ? lastVentes.map(v => `<li><strong>${v.seller}</strong> a vendu <em>${v.item}</em> (${v.price} S) - <small>${v.date}</small></li>`).join('')
    : '<li>Aucune vente pour le moment.</li>';
}

function renderComptoir() {
  const platsEl = document.getElementById('comptoir-plats');
  platsEl.innerHTML = state.plats.map(p => `
    <div class="item-card">
      <div>
        <h4>${p.name}</h4>
        <p class="item-meta">Prix : ${p.price} Septims</p>
        <p class="item-meta ${p.qty <= 3 ? 'low-stock' : ''}">Stock : ${p.qty}</p>
      </div>
      <button class="btn" ${p.qty <= 0 ? 'disabled' : ''} onclick="sellPlat(${p.id})">
        ${p.qty > 0 ? 'Vendre' : 'Rupture'}
      </button>
    </div>
  `).join('');

  const menusEl = document.getElementById('comptoir-menus');
  menusEl.innerHTML = state.menus.map(m => `
    <div class="item-card">
      <div>
        <h4>${m.name}</h4>
        <p class="item-meta">Contient : ${m.plats.join(', ')}</p>
        <p class="item-meta">Prix : ${m.price} Septims</p>
      </div>
      <button class="btn" onclick="sellMenu(${m.id})">Vendre le menu</button>
    </div>
  `).join('');
}

window.sellPlat = function(platId) {
  const seller = document.getElementById('global-seller').value;
  if (!seller) return showToast('Sélectionnez un vendeur !', true);

  const plat = state.plats.find(p => p.id === platId);
  if (!plat || plat.qty <= 0) return showToast('Stock insuffisant !', true);

  plat.qty -= 1;
  state.ventes.push({
    date: new Date().toLocaleString('fr-FR'),
    seller,
    item: plat.name,
    type: 'Plat',
    price: plat.price,
    commission: +(plat.price * 0.25).toFixed(2)
  });

  saveState();
  renderAll();
  showToast(`${seller} a vendu ${plat.name} (+${(plat.price * 0.25).toFixed(2)} S)`);
};

window.sellMenu = function(menuId) {
  const seller = document.getElementById('global-seller').value;
  if (!seller) return showToast('Sélectionnez un vendeur !', true);

  const menu = state.menus.find(m => m.id === menuId);
  if (!menu) return;

  for (const platName of menu.plats) {
    const plat = state.plats.find(p => p.name === platName);
    if (!plat || plat.qty <= 0) {
      return showToast(`Rupture sur "${platName}" pour ce menu !`, true);
    }
  }

  for (const platName of menu.plats) {
    const plat = state.plats.find(p => p.name === platName);
    plat.qty -= 1;
  }

  state.ventes.push({
    date: new Date().toLocaleString('fr-FR'),
    seller,
    item: menu.name,
    type: 'Menu',
    price: menu.price,
    commission: +(menu.price * 0.25).toFixed(2)
  });

  saveState();
  renderAll();
  showToast(`${seller} a vendu ${menu.name} (+${(menu.price * 0.25).toFixed(2)} S)`);
};

// Stock
function renderStock() {
  document.getElementById('table-ingredients').innerHTML = state.ingredients.map(i => `
    <tr>
      <td>${i.name}</td>
      <td class="${i.qty <= 3 ? 'low-stock' : ''}">${i.qty}</td>
      <td>
        <button class="btn small secondary" onclick="changeIngQty(${i.id}, -1)">-1</button>
        <button class="btn small secondary" onclick="changeIngQty(${i.id}, 1)">+1</button>
        <button class="btn small danger" onclick="deleteIng(${i.id})">X</button>
      </td>
    </tr>
  `).join('');

  document.getElementById('table-plats').innerHTML = state.plats.map(p => `
    <tr>
      <td>${p.name}</td>
      <td>${p.price} S</td>
      <td class="${p.qty <= 3 ? 'low-stock' : ''}">${p.qty}</td>
      <td>
        <button class="btn small secondary" onclick="changePlatQty(${p.id}, -1)">-1</button>
        <button class="btn small secondary" onclick="changePlatQty(${p.id}, 1)">+1</button>
        <button class="btn small danger" onclick="deletePlat(${p.id})">X</button>
      </td>
    </tr>
  `).join('');
}

window.changeIngQty = (id, delta) => {
  const ing = state.ingredients.find(i => i.id === id);
  if (ing) {
    ing.qty = Math.max(0, ing.qty + delta);
    saveState();
    renderAll();
  }
};

window.deleteIng = (id) => {
  state.ingredients = state.ingredients.filter(i => i.id !== id);
  saveState();
  renderAll();
};

window.changePlatQty = (id, delta) => {
  const plat = state.plats.find(p => p.id === id);
  if (plat) {
    plat.qty = Math.max(0, plat.qty + delta);
    saveState();
    renderAll();
  }
};

window.deletePlat = (id) => {
  state.plats = state.plats.filter(p => p.id !== id);
  saveState();
  renderAll();
};

document.getElementById('form-ingredient').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('ing-name').value.trim();
  const qty = parseInt(document.getElementById('ing-qty').value, 10) || 0;
  const existing = state.ingredients.find(i => i.name.toLowerCase() === name.toLowerCase());

  if (existing) {
    existing.qty += qty;
  } else {
    state.ingredients.push({ id: Date.now(), name, qty });
  }
  e.target.reset();
  saveState();
  renderAll();
  showToast('Ingrédient mis à jour !');
});

document.getElementById('form-plat').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('plat-name').value.trim();
  const qty = parseInt(document.getElementById('plat-qty').value, 10) || 0;
  const price = parseInt(document.getElementById('plat-price').value, 10) || 1;
  const existing = state.plats.find(p => p.name.toLowerCase() === name.toLowerCase());

  if (existing) {
    existing.qty += qty;
    existing.price = price;
  } else {
    state.plats.push({ id: Date.now(), name, qty, price });
  }
  e.target.reset();
  saveState();
  renderAll();
  showToast('Plat mis à jour !');
});

// Recettes & Craft
function addRecetteIngredientRow() {
  const container = document.getElementById('recette-ingredients-list');
  const row = document.createElement('div');
  row.className = 'form-row';
  const options = state.ingredients.map(i => `<option value="${i.name}">${i.name}</option>`).join('');
  row.innerHTML = `
    <select class="rec-ing-name">${options}</select>
    <input type="number" class="rec-ing-qty" min="1" value="1" required>
    <button type="button" class="btn small danger" onclick="this.parentElement.remove()">Retirer</button>
  `;
  container.appendChild(row);
}

document.getElementById('btn-add-recette-ing').addEventListener('click', addRecetteIngredientRow);

document.getElementById('form-recette').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('recette-name').value.trim();
  const price = parseInt(document.getElementById('recette-price').value, 10) || 1;
  const rows = [...document.querySelectorAll('#recette-ingredients-list .form-row')];
  const ingredients = rows.map(r => ({
    name: r.querySelector('.rec-ing-name').value,
    qty: parseInt(r.querySelector('.rec-ing-qty').value, 10) || 1
  }));

  if (!ingredients.length) return showToast('Ajoutez au moins un ingrédient !', true);

  state.recettes.push({ id: Date.now(), name, price, ingredients });
  e.target.reset();
  document.getElementById('recette-ingredients-list').innerHTML = '';
  saveState();
  renderAll();
  showToast('Recette enregistrée !');
});

function renderRecettes() {
  document.getElementById('liste-recettes').innerHTML = state.recettes.map(r => `
    <div class="item-card">
      <div>
        <h4>${r.name}</h4>
        <p class="item-meta">Prix de vente : ${r.price} Septims</p>
        <p class="item-meta">Ingrédients : ${r.ingredients.map(i => `${i.qty}x ${i.name}`).join(', ')}</p>
      </div>
      <div style="display:flex; gap:0.5rem;">
        <button class="btn" onclick="craftRecette(${r.id})">Crafter (+1)</button>
        <button class="btn small danger" onclick="deleteRecette(${r.id})">X</button>
      </div>
    </div>
  `).join('');
}

window.craftRecette = function(id) {
  const rec = state.recettes.find(r => r.id === id);
  if (!rec) return;

  for (const req of rec.ingredients) {
    const ing = state.ingredients.find(i => i.name.toLowerCase() === req.name.toLowerCase());
    if (!ing || ing.qty < req.qty) {
      return showToast(`Pas assez de "${req.name}" !`, true);
    }
  }

  for (const req of rec.ingredients) {
    const ing = state.ingredients.find(i => i.name.toLowerCase() === req.name.toLowerCase());
    ing.qty -= req.qty;
  }

  const existingPlat = state.plats.find(p => p.name.toLowerCase() === rec.name.toLowerCase());
  if (existingPlat) {
    existingPlat.qty += 1;
    existingPlat.price = rec.price;
  } else {
    state.plats.push({ id: Date.now(), name: rec.name, price: rec.price, qty: 1 });
  }

  saveState();
  renderAll();
  showToast(`${rec.name} crafté et ajouté au stock !`);
};

window.deleteRecette = (id) => {
  state.recettes = state.recettes.filter(r => r.id !== id);
  saveState();
  renderAll();
};

// Menus
function renderMenus() {
  document.getElementById('menu-plats-checkboxes').innerHTML = state.plats.map(p => `
    <label><input type="checkbox" value="${p.name}"> ${p.name}</label>
  `).join('');

  document.getElementById('liste-menus').innerHTML = state.menus.map(m => `
    <div class="item-card">
      <div>
        <h4>${m.name}</h4>
        <p class="item-meta">Prix : ${m.price} Septims</p>
        <p class="item-meta">Plats : ${m.plats.join(', ')}</p>
      </div>
      <button class="btn small danger" onclick="deleteMenu(${m.id})">Supprimer</button>
    </div>
  `).join('');
}

document.getElementById('form-menu').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('menu-name').value.trim();
  const price = parseInt(document.getElementById('menu-price').value, 10) || 1;
  const plats = [...document.querySelectorAll('#menu-plats-checkboxes input:checked')].map(c => c.value);

  if (!plats.length) return showToast('Cochez au moins un plat !', true);

  state.menus.push({ id: Date.now(), name, price, plats });
  e.target.reset();
  saveState();
  renderAll();
  showToast('Menu créé !');
});

window.deleteMenu = (id) => {
  state.menus = state.menus.filter(m => m.id !== id);
  saveState();
  renderAll();
};

// Employés
function renderEmployes() {
  document.getElementById('table-employes').innerHTML = state.employes.map(e => {
    const ventesEmp = state.ventes.filter(v => v.seller === e.name);
    const total = ventesEmp.reduce((sum, v) => sum + v.price, 0);
    const comm = total * 0.25;
    return `
      <tr>
        <td>${e.name}</td>
        <td>${e.role}</td>
        <td>${ventesEmp.length}</td>
        <td>${total} Septims</td>
        <td><strong>${comm.toFixed(2)} Septims</strong></td>
        <td><button class="btn small danger" onclick="deleteEmploye(${e.id})">Renvoyer</button></td>
      </tr>
    `;
  }).join('');
}

document.getElementById('form-employe').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('emp-name').value.trim();
  const role = document.getElementById('emp-role').value.trim();
  state.employes.push({ id: Date.now(), name, role });
  e.target.reset();
  saveState();
  renderAll();
  showToast(`${name} a été embauché !`);
});

window.deleteEmploye = (id) => {
  state.employes = state.employes.filter(e => e.id !== id);
  saveState();
  renderAll();
};

// Historique
document.getElementById('filter-seller').addEventListener('change', renderHistorique);

function renderHistorique() {
  const filter = document.getElementById('filter-seller').value || 'ALL';
  const filtered = filter === 'ALL'
    ? state.ventes
    : state.ventes.filter(v => v.seller === filter);

  document.getElementById('table-historique').innerHTML = filtered.slice().reverse().map(v => `
    <tr>
      <td>${v.date}</td>
      <td>${v.seller}</td>
      <td>${v.item}</td>
      <td>${v.type}</td>
      <td>${v.price} S</td>
      <td>${v.commission} S</td>
    </tr>
  `).join('');
}

document.getElementById('btn-reset-data').addEventListener('click', () => {
  if (confirm('Réinitialiser toutes les données de démonstration ?')) {
    state = structuredClone(defaultState);
    saveState();
    renderAll();
    showToast('Données réinitialisées.');
  }
});

// Lancement initial
renderAll();
