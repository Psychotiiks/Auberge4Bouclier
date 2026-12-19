 <script>
        const STORAGE_KEY = 'sanglier_dore_rp_data_v1';

        // Données de démonstration initiales
        function getDefaultData() {
            return {
                employees: [
                    { id: 'emp1', name: 'Balgruuf', role: 'Tavernier' },
                    { id: 'emp2', name: 'Lyria', role: 'Cuisinier' },
                    { id: 'emp3', name: 'Garrick', role: 'Serveur' }
                ],
                ingredients: [
                    { id: 'ing1', name: 'Farine', qty: 24 },
                    { id: 'ing2', name: 'Viande de venaison', qty: 18 },
                    { id: 'ing3', name: 'Pomme', qty: 15 },
                    { id: 'ing4', name: 'Hydromel brut', qty: 20 },
                    { id: 'ing5', name: 'Fromage d\'Eidar', qty: 12 },
                    { id: 'ing6', name: 'Sel de mer', qty: 4 }
                ],
                recipes: [
                    {
                        id: 'rec1',
                        name: 'Ragoût de Venaison',
                        price: 25,
                        stock: 8,
                        ingredients: [
                            { ingredientId: 'ing2', qty: 2 },
                            { ingredientId: 'ing6', qty: 1 }
                        ]
                    },
                    {
                        id: 'rec2',
                        name: 'Chope d\'Hydromel',
                        price: 12,
                        stock: 14,
                        ingredients: [
                            { ingredientId: 'ing4', qty: 1 }
                        ]
                    },
                    {
                        id: 'rec3',
                        name: 'Tourte aux Pommes & Fromage',
                        price: 18,
                        stock: 5,
                        ingredients: [
                            { ingredientId: 'ing1', qty: 2 },
                            { ingredientId: 'ing3', qty: 2 },
                            { ingredientId: 'ing5', qty: 1 }
                        ]
                    }
                ],
                menus: [
                    {
                        id: 'menu1',
                        name: 'Menu du Voyageur',
                        price: 32,
                        dishIds: ['rec1', 'rec2']
                    }
                ],
                sales: [
                    {
                        id: 'sale1',
                        date: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
                        employeeId: 'emp1',
                        employeeName: 'Balgruuf',
                        itemName: 'Ragoût de Venaison',
                        type: 'Plat',
                        qty: 2,
                        total: 50,
                        commission: 12.5
                    },
                    {
                        id: 'sale2',
                        date: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
                        employeeId: 'emp3',
                        employeeName: 'Garrick',
                        itemName: 'Menu du Voyageur',
                        type: 'Menu',
                        qty: 1,
                        total: 32,
                        commission: 8
                    }
                ]
            };
        }

        let appData = loadData();
        let confirmCallback = null;

        function loadData() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) return JSON.parse(raw);
            } catch (e) {
                console.error('Erreur lecture localStorage:', e);
            }
            const defaults = getDefaultData();
            saveData(defaults);
            return defaults;
        }

        function saveData(data = appData) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            } catch (e) {
                console.error('Erreur sauvegarde localStorage:', e);
                showToast('Impossible de sauvegarder dans le navigateur.', 'error');
            }
        }

        function generateId(prefix) {
            return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        }

        function formatDate(isoString) {
            const d = new Date(isoString);
            return d.toLocaleString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        function formatSeptims(amount) {
            return Number.isInteger(amount) ? `${amount}` : `${amount.toFixed(2).replace(/\.00$/, '')}`;
        }

        // Notifications Toast
        function showToast(message, type = 'success') {
            const container = document.getElementById('toast-container');
            const colors = {
                success: 'bg-emerald-950/95 border-emerald-500/70 text-emerald-200',
                error: 'bg-red-950/95 border-red-500/70 text-red-200',
                info: 'bg-amber-950/95 border-amber-500/70 text-amber-200'
            };
            const icons = {
                success: 'fa-circle-check text-emerald-400',
                error: 'fa-circle-xmark text-red-400',
                info: 'fa-coins text-amber-400'
            };
            const toast = document.createElement('div');
            toast.className = `toast-enter pointer-events-auto border rounded-lg px-4 py-3 shadow-xl flex items-center gap-3 ${colors[type] || colors.info}`;
            toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info} text-lg"></i><span class="text-sm font-semibold">${message}</span>`;
            container.appendChild(toast);
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transition = 'opacity 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }, 3500);
        }

        // Modal de confirmation
        function openConfirmModal(title, message, onConfirm) {
            document.getElementById('confirm-title').textContent = title;
            document.getElementById('confirm-message').textContent = message;
            confirmCallback = onConfirm;
            const modal = document.getElementById('confirm-modal');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }

        document.getElementById('confirm-cancel-btn').addEventListener('click', closeConfirmModal);
        document.getElementById('confirm-ok-btn').addEventListener('click', () => {
            if (confirmCallback) confirmCallback();
            closeConfirmModal();
        });

        function closeConfirmModal() {
            const modal = document.getElementById('confirm-modal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            confirmCallback = null;
        }

        // Navigation
        function toggleMobileNav() {
            const nav = document.getElementById('main-nav');
            nav.classList.toggle('hidden');
        }

        function switchTab(tabId) {
            document.querySelectorAll('.tab-section').forEach(sec => sec.classList.add('hidden'));
            document.getElementById(`tab-${tabId}`).classList.remove('hidden');

            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.tab === tabId);
            });

            // Fermer le menu mobile après clic
            if (window.innerWidth < 768) {
                document.getElementById('main-nav').classList.add('hidden');
            }
            renderAll();
        }

        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        function switchStockSubTab(subTab) {
            const ingPanel = document.getElementById('stock-ingredients-panel');
            const dishPanel = document.getElementById('stock-dishes-panel');
            const ingBtn = document.getElementById('subtab-btn-ingredients');
            const dishBtn = document.getElementById('subtab-btn-dishes');

            if (subTab === 'ingredients') {
                ingPanel.classList.remove('hidden');
                dishPanel.classList.add('hidden');
                ingBtn.className = 'px-4 py-1.5 rounded-md font-cinzel text-sm font-bold bg-amber-600/30 text-amber-300 border border-amber-500/40';
                dishBtn.className = 'px-4 py-1.5 rounded-md font-cinzel text-sm font-bold text-amber-100/70 hover:text-amber-300 border border-transparent';
            } else {
                ingPanel.classList.add('hidden');
                dishPanel.classList.remove('hidden');
                dishBtn.className = 'px-4 py-1.5 rounded-md font-cinzel text-sm font-bold bg-amber-600/30 text-amber-300 border border-amber-500/40';
                ingBtn.className = 'px-4 py-1.5 rounded-md font-cinzel text-sm font-bold text-amber-100/70 hover:text-amber-300 border border-transparent';
            }
        }

        // Rendu global
        function renderAll() {
            renderDashboard();
            renderEmployees();
            renderStock();
            renderRecipes();
            renderCounter();
            renderHistory();
        }

        // 1. RENDER TABLEAU DE BORD
        function renderDashboard() {
            const totalRevenue = appData.sales.reduce((sum, s) => sum + s.total, 0);
            const lowIngs = appData.ingredients.filter(i => i.qty <= 5);
            const lowDishes = appData.recipes.filter(r => r.stock <= 5);
            const totalLow = lowIngs.length + lowDishes.length;

            document.getElementById('header-revenue').textContent = `${formatSeptims(totalRevenue)} Septims`;
            document.getElementById('stat-revenue').innerHTML = `${formatSeptims(totalRevenue)} <span class="text-sm font-normal">Sep.</span>`;
            document.getElementById('stat-sales-count').textContent = appData.sales.length;
            document.getElementById('stat-employees-count').textContent = appData.employees.length;
            document.getElementById('stat-low-stock').textContent = totalLow;

            // Dernières ventes
            const recentContainer = document.getElementById('dashboard-recent-sales');
            const recentSales = [...appData.sales].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
            if (recentSales.length === 0) {
                recentContainer.innerHTML = `<p class="text-amber-100/50 italic">Aucune vente enregistrée pour le moment.</p>`;
            } else {
                recentContainer.innerHTML = recentSales.map(s => `
                    <div class="flex items-center justify-between bg-[#1c130d] border border-amber-500/20 rounded-lg px-3 py-2">
                        <div>
                            <p class="font-semibold text-amber-100">${s.qty}x ${s.itemName} <span class="text-xs text-amber-300/70">(${s.type})</span></p>
                            <p class="text-xs text-amber-200/60">Par ${s.employeeName} • ${formatDate(s.date)}</p>
                        </div>
                        <div class="text-right">
                            <p class="font-cinzel font-bold text-amber-300">${formatSeptims(s.total)} Sep.</p>
                            <p class="text-xs text-emerald-400">+${formatSeptims(s.commission)} (25%)</p>
                        </div>
                    </div>
                `).join('');
            }

            // Alertes stock bas
            const lowContainer = document.getElementById('dashboard-low-stock-list');
            const lowItems = [
                ...lowIngs.map(i => ({ name: i.name, qty: i.qty, kind: 'Ingrédient' })),
                ...lowDishes.map(r => ({ name: r.name, qty: r.stock, kind: 'Plat' }))
            ];
            if (lowItems.length === 0) {
                lowContainer.innerHTML = `<p class="text-emerald-300/80 italic"><i class="fa-solid fa-check mr-1"></i> Toutes les réserves sont bien approvisionnées !</p>`;
            } else {
                lowContainer.innerHTML = lowItems.map(item => `
                    <div class="flex items-center justify-between bg-rose-950/30 border border-rose-500/30 rounded-lg px-3 py-2">
                        <div>
                            <p class="font-semibold text-rose-100">${item.name}</p>
                            <p class="text-xs text-rose-300/70">${item.kind}</p>
                        </div>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-900/70 text-rose-200 border border-rose-500/40">
                            Reste : ${item.qty}
                        </span>
                    </div>
                `).join('');
            }
        }

        // 2. EMPLOYÉS & REVENUS
        document.getElementById('form-add-employee').addEventListener('submit', e => {
            e.preventDefault();
            const nameInput = document.getElementById('emp-name');
            const roleInput = document.getElementById('emp-role');
            const name = nameInput.value.trim();
            if (!name) return;

            appData.employees.push({
                id: generateId('emp'),
                name,
                role: roleInput.value
            });
            saveData();
            nameInput.value = '';
            showToast(`${name} a rejoint l'auberge !`, 'success');
            renderAll();
        });

        function deleteEmployee(id) {
            const emp = appData.employees.find(e => e.id === id);
            if (!emp) return;
            openConfirmModal(
                'Renvoyer un employé',
                `Voulez-vous vraiment retirer ${emp.name} de la liste des employés ? (Son historique de ventes sera conservé.)`,
                () => {
                    appData.employees = appData.employees.filter(e => e.id !== id);
                    saveData();
                    showToast(`${emp.name} a quitté l'auberge.`, 'info');
                    renderAll();
                }
            );
        }

        function renderEmployees() {
            const container = document.getElementById('employees-list');
            if (appData.employees.length === 0) {
                container.innerHTML = `<p class="text-amber-100/60 italic col-span-full">Aucun employé recruté pour le moment.</p>`;
                return;
            }

            container.innerHTML = appData.employees.map(emp => {
                const empSales = appData.sales.filter(s => s.employeeId === emp.id);
                const totalSold = empSales.reduce((sum, s) => sum + s.total, 0);
                const salary = totalSold * 0.25;
                return `
                    <div class="tavern-card p-5 flex flex-col justify-between gap-4">
                        <div class="flex items-start justify-between">
                            <div class="flex items-center gap-3">
                                <div class="w-11 h-11 rounded-full bg-amber-900/50 border border-amber-500/40 flex items-center justify-center text-amber-300 text-lg">
                                    <i class="fa-solid fa-user-shield"></i>
                                </div>
                                <div>
                                    <h3 class="text-xl font-bold text-amber-200 leading-tight">${emp.name}</h3>
                                    <span class="text-xs px-2 py-0.5 rounded bg-[#2a1d13] border border-amber-500/30 text-amber-300/90">${emp.role}</span>
                                </div>
                            </div>
                            <button onclick="deleteEmployee('${emp.id}')" class="text-rose-400/70 hover:text-rose-300 p-1.5" title="Supprimer">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                        <div class="grid grid-cols-2 gap-3 pt-3 border-t border-amber-500/20">
                            <div class="bg-[#18100a] rounded-lg p-2.5">
                                <p class="text-[11px] uppercase tracking-wider text-amber-200/60">Ventes totales</p>
                                <p class="font-cinzel font-bold text-amber-100 text-lg">${formatSeptims(totalSold)} <span class="text-xs font-normal">Sep.</span></p>
                                <p class="text-xs text-amber-200/50">${empSales.length} transaction(s)</p>
                            </div>
                            <div class="bg-amber-950/30 border border-amber-500/30 rounded-lg p-2.5">
                                <p class="text-[11px] uppercase tracking-wider text-amber-300/80">Revenu (25%)</p>
                                <p class="font-cinzel font-bold text-amber-300 text-lg">${formatSeptims(salary)} <span class="text-xs font-normal">Sep.</span></p>
                                <p class="text-xs text-emerald-400/80">Part acquise</p>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // 3. STOCK
        document.getElementById('form-add-ingredient').addEventListener('submit', e => {
            e.preventDefault();
            const nameInput = document.getElementById('ing-name');
            const qtyInput = document.getElementById('ing-qty');
            const name = nameInput.value.trim();
            const qty = parseInt(qtyInput.value, 10) || 0;
            if (!name) return;

            appData.ingredients.push({
                id: generateId('ing'),
                name,
                qty: Math.max(0, qty)
            });
            saveData();
            nameInput.value = '';
            qtyInput.value = '10';
            showToast(`Ingrédient "${name}" ajouté au stock.`, 'success');
            renderAll();
        });

        function adjustIngredient(id, delta) {
            const ing = appData.ingredients.find(i => i.id === id);
            if (!ing) return;
            ing.qty = Math.max(0, ing.qty + delta);
            saveData();
            renderAll();
        }

        function setIngredientQty(id, value) {
            const ing = appData.ingredients.find(i => i.id === id);
            if (!ing) return;
            const parsed = parseInt(value, 10);
            if (!isNaN(parsed)) {
                ing.qty = Math.max(0, parsed);
                saveData();
                renderAll();
            }
        }

        function deleteIngredient(id) {
            const ing = appData.ingredients.find(i => i.id === id);
            if (!ing) return;
            openConfirmModal(
                'Supprimer un ingrédient',
                `Voulez-vous supprimer "${ing.name}" du stock ?`,
                () => {
                    appData.ingredients = appData.ingredients.filter(i => i.id !== id);
                    saveData();
                    showToast(`"${ing.name}" supprimé.`, 'info');
                    renderAll();
                }
            );
        }

        function adjustDishStock(id, delta) {
            const rec = appData.recipes.find(r => r.id === id);
            if (!rec) return;
            rec.stock = Math.max(0, rec.stock + delta);
            saveData();
            renderAll();
        }

        function setDishStockQty(id, value) {
            const rec = appData.recipes.find(r => r.id === id);
            if (!rec) return;
            const parsed = parseInt(value, 10);
            if (!isNaN(parsed)) {
                rec.stock = Math.max(0, parsed);
                saveData();
                renderAll();
            }
        }

        function renderStock() {
            // Ingrédients
            const ingTbody = document.getElementById('ingredients-table-body');
            if (appData.ingredients.length === 0) {
                ingTbody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-amber-100/50 italic">Aucun ingrédient en stock.</td></tr>`;
            } else {
                ingTbody.innerHTML = appData.ingredients.map(ing => {
                    const isLow = ing.qty <= 5;
                    const badge = ing.qty === 0
                        ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-950 text-red-300 border border-red-500/40">Épuisé</span>`
                        : isLow
                            ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-500/40">Stock bas</span>`
                            : `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">En stock</span>`;
                    return `
                        <tr class="hover:bg-amber-500/5">
                            <td class="py-3 px-4 font-semibold text-amber-100">${ing.name}</td>
                            <td class="py-3 px-4 text-center">
                                <div class="inline-flex items-center gap-1.5">
                                    <button onclick="adjustIngredient('${ing.id}', -1)" class="btn-wood w-8 h-8 rounded flex items-center justify-center">-</button>
                                    <input type="number" min="0" value="${ing.qty}" onchange="setIngredientQty('${ing.id}', this.value)" class="tavern-input w-16 text-center py-1 px-1">
                                    <button onclick="adjustIngredient('${ing.id}', 1)" class="btn-wood w-8 h-8 rounded flex items-center justify-center">+</button>
                                </div>
                            </td>
                            <td class="py-3 px-4 text-center">${badge}</td>
                            <td class="py-3 px-4 text-right">
                                <button onclick="deleteIngredient('${ing.id}')" class="text-rose-400/70 hover:text-rose-300 p-2" title="Supprimer">
                                    <i class="fa-solid fa-trash-can"></i>
                                </button>
                            </td>
                        </tr>
                    `;
                }).join('');
            }

            // Plats prêts
            const dishTbody = document.getElementById('dishes-stock-table-body');
            if (appData.recipes.length === 0) {
                dishTbody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-amber-100/50 italic">Aucune recette créée pour le moment.</td></tr>`;
            } else {
                dishTbody.innerHTML = appData.recipes.map(rec => `
                    <tr class="hover:bg-amber-500/5">
                        <td class="py-3 px-4 font-semibold text-amber-100">${rec.name}</td>
                        <td class="py-3 px-4 text-center font-cinzel text-amber-300">${formatSeptims(rec.price)} Sep.</td>
                        <td class="py-3 px-4 text-center font-bold ${rec.stock <= 5 ? 'text-rose-300' : 'text-emerald-300'}">${rec.stock}</td>
                        <td class="py-3 px-4 text-right">
                            <div class="inline-flex items-center gap-1.5">
                                <button onclick="adjustDishStock('${rec.id}', -1)" class="btn-wood w-8 h-8 rounded flex items-center justify-center">-</button>
                                <input type="number" min="0" value="${rec.stock}" onchange="setDishStockQty('${rec.id}', this.value)" class="tavern-input w-16 text-center py-1 px-1">
                                <button onclick="adjustDishStock('${rec.id}', 1)" class="btn-wood w-8 h-8 rounded flex items-center justify-center">+</button>
                            </div>
                        </td>
                    </tr>
                `).join('');
            }
        }

        // 4. RECETTES & CRAFT
        function addRecipeIngredientRow() {
            const container = document.getElementById('recipe-ingredients-container');
            if (appData.ingredients.length === 0) {
                showToast('Ajoutez d\'abord des ingrédients dans le stock.', 'error');
                return;
            }
            const row = document.createElement('div');
            row.className = 'flex flex-col sm:flex-row gap-2 items-center recipe-ing-row';
            const options = appData.ingredients.map(i => `<option value="${i.id}">${i.name} (Stock: ${i.qty})</option>`).join('');
            row.innerHTML = `
                <select class="tavern-input flex-1 w-full rec-ing-select">${options}</select>
                <input type="number" min="1" value="1" class="tavern-input w-full sm:w-28 rec-ing-qty" placeholder="Qté">
                <button type="button" onclick="this.parentElement.remove()" class="text-rose-400 hover:text-rose-300 px-2 py-1" title="Retirer">
                    <i class="fa-solid fa-xmark text-lg"></i>
                </button>
            `;
            container.appendChild(row);
        }

        document.getElementById('form-add-recipe').addEventListener('submit', e => {
            e.preventDefault();
            const name = document.getElementById('rec-name').value.trim();
            const price = parseFloat(document.getElementById('rec-price').value);
            if (!name || isNaN(price) || price <= 0) return;

            const rows = document.querySelectorAll('.recipe-ing-row');
            const ingredients = [];
            rows.forEach(row => {
                const ingredientId = row.querySelector('.rec-ing-select').value;
                const qty = parseInt(row.querySelector('.rec-ing-qty').value, 10) || 1;
                if (ingredientId && qty > 0) {
                    const existing = ingredients.find(i => i.ingredientId === ingredientId);
                    if (existing) existing.qty += qty;
                    else ingredients.push({ ingredientId, qty });
                }
            });

            if (ingredients.length === 0) {
                showToast('Ajoutez au moins un ingrédient à la recette.', 'error');
                return;
            }

            appData.recipes.push({
                id: generateId('rec'),
                name,
                price,
                stock: 0,
                ingredients
            });
            saveData();
            document.getElementById('rec-name').value = '';
            document.getElementById('rec-price').value = '20';
            document.getElementById('recipe-ingredients-container').innerHTML = '';
            showToast(`Recette "${name}" enregistrée !`, 'success');
            renderAll();
        });

        function craftRecipe(recipeId) {
            const recipe = appData.recipes.find(r => r.id === recipeId);
            if (!recipe) return;
            const qtyInput = document.getElementById(`craft-qty-${recipeId}`);
            const qtyToCraft = parseInt(qtyInput ? qtyInput.value : 1, 10) || 1;
            if (qtyToCraft <= 0) return;

            // Vérification du stock d'ingrédients
            for (const req of recipe.ingredients) {
                const ing = appData.ingredients.find(i => i.id === req.ingredientId);
                const needed = req.qty * qtyToCraft;
                if (!ing || ing.qty < needed) {
                    showToast(`Stock insuffisant : ${ing ? ing.name : 'Ingrédient supprimé'} (requis : ${needed}).`, 'error');
                    return;
                }
            }

            // Déduction des ingrédients
            for (const req of recipe.ingredients) {
                const ing = appData.ingredients.find(i => i.id === req.ingredientId);
                ing.qty -= req.qty * qtyToCraft;
            }

            // Ajout au stock des plats
            recipe.stock += qtyToCraft;
            saveData();
            showToast(`Craft réussi : +${qtyToCraft} ${recipe.name} ajouté(s) au stock !`, 'success');
            renderAll();
        }

        function deleteRecipe(recipeId) {
            const rec = appData.recipes.find(r => r.id === recipeId);
            if (!rec) return;
            openConfirmModal(
                'Supprimer une recette',
                `Voulez-vous supprimer la recette "${rec.name}" ?`,
                () => {
                    appData.recipes = appData.recipes.filter(r => r.id !== recipeId);
                    saveData();
                    showToast(`Recette "${rec.name}" supprimée.`, 'info');
                    renderAll();
                }
            );
        }

        function renderRecipes() {
            const container = document.getElementById('recipes-list');
            // Initialise une ligne d'ingrédient si le conteneur est vide
            const ingRowsContainer = document.getElementById('recipe-ingredients-container');
            if (ingRowsContainer.children.length === 0 && appData.ingredients.length > 0) {
                addRecipeIngredientRow();
            }

            if (appData.recipes.length === 0) {
                container.innerHTML = `<p class="text-amber-100/60 italic col-span-full">Aucune recette disponible.</p>`;
                return;
            }

            container.innerHTML = appData.recipes.map(rec => {
                const reqHtml = rec.ingredients.map(req => {
                    const ing = appData.ingredients.find(i => i.id === req.ingredientId);
                    const hasEnough = ing && ing.qty >= req.qty;
                    return `
                        <li class="flex justify-between text-sm ${hasEnough ? 'text-amber-100/90' : 'text-rose-300'}">
                            <span>• ${ing ? ing.name : 'Ingrédient supprimé'}</span>
                            <span class="font-semibold">${req.qty} <span class="text-xs opacity-70">(Dispo: ${ing ? ing.qty : 0})</span></span>
                        </li>
                    `;
                }).join('');

                return `
                    <div class="tavern-card p-5 flex flex-col justify-between gap-4">
                        <div>
                            <div class="flex items-start justify-between gap-2 mb-2">
                                <div>
                                    <h4 class="text-xl font-bold text-amber-300">${rec.name}</h4>
                                    <p class="text-sm text-amber-200/80 font-cinzel">${formatSeptims(rec.price)} Septims / unité</p>
                                </div>
                                <div class="flex items-center gap-2">
                                    <span class="px-2.5 py-1 rounded bg-[#18100a] border border-amber-500/30 text-xs text-amber-200">
                                        Stock : <strong>${rec.stock}</strong>
                                    </span>
                                    <button onclick="deleteRecipe('${rec.id}')" class="text-rose-400/70 hover:text-rose-300 p-1" title="Supprimer">
                                        <i class="fa-solid fa-trash-can"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="bg-[#18100a] rounded-lg p-3 border border-amber-500/15 mt-3">
                                <p class="text-xs uppercase tracking-wider text-amber-300/70 mb-1.5 font-cinzel">Ingrédients requis :</p>
                                <ul class="space-y-1">${reqHtml}</ul>
                            </div>
                        </div>

                        <div class="flex items-center gap-2 pt-3 border-t border-amber-500/20">
                            <input type="number" id="craft-qty-${rec.id}" min="1" value="1" class="tavern-input w-20 text-center" aria-label="Quantité à cuisiner">
                            <button onclick="craftRecipe('${rec.id}')" class="btn-gold flex-1 py-2 px-4 rounded-lg text-sm">
                                <i class="fa-solid fa-fire-burner mr-1"></i> Cuisiner / Craft
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // 5. COMPTOIR (VENTES & MENUS)
        document.getElementById('form-add-menu').addEventListener('submit', e => {
            e.preventDefault();
            const name = document.getElementById('menu-name').value.trim();
            const price = parseFloat(document.getElementById('menu-price').value);
            const checked = Array.from(document.querySelectorAll('.menu-dish-cb:checked')).map(cb => cb.value);

            if (!name || isNaN(price) || price <= 0) return;
            if (checked.length === 0) {
                showToast('Sélectionnez au moins un plat pour composer le menu.', 'error');
                return;
            }

            appData.menus.push({
                id: generateId('menu'),
                name,
                price,
                dishIds: checked
            });
            saveData();
            document.getElementById('menu-name').value = '';
            document.getElementById('menu-price').value = '35';
            showToast(`Menu "${name}" créé !`, 'success');
            renderAll();
        });

        function sellDish(recipeId) {
            const sellerId = document.getElementById('active-seller-select').value;
            const emp = appData.employees.find(e => e.id === sellerId);
            if (!emp) {
                showToast('Veuillez recruter et sélectionner un employé vendeur.', 'error');
                return;
            }
            const recipe = appData.recipes.find(r => r.id === recipeId);
            if (!recipe || recipe.stock < 1) {
                showToast(`Stock insuffisant pour "${recipe ? recipe.name : 'ce plat'}".`, 'error');
                return;
            }

            recipe.stock -= 1;
            const total = recipe.price;
            const commission = total * 0.25;

            appData.sales.push({
                id: generateId('sale'),
                date: new Date().toISOString(),
                employeeId: emp.id,
                employeeName: emp.name,
                itemName: recipe.name,
                type: 'Plat',
                qty: 1,
                total,
                commission
            });
            saveData();
            showToast(`Vendu : 1x ${recipe.name} par ${emp.name} (+${formatSeptims(commission)} Sep. de part).`, 'success');
            renderAll();
        }

        function sellMenu(menuId) {
            const sellerId = document.getElementById('active-seller-select').value;
            const emp = appData.employees.find(e => e.id === sellerId);
            if (!emp) {
                showToast('Veuillez recruter et sélectionner un employé vendeur.', 'error');
                return;
            }
            const menu = appData.menus.find(m => m.id === menuId);
            if (!menu) return;

            // Vérification du stock de chaque plat du menu
            for (const dishId of menu.dishIds) {
                const dish = appData.recipes.find(r => r.id === dishId);
                if (!dish || dish.stock < 1) {
                    showToast(`Stock insuffisant : "${dish ? dish.name : 'Plat supprimé'}" requis pour ce menu.`, 'error');
                    return;
                }
            }

            // Déduction des plats
            for (const dishId of menu.dishIds) {
                const dish = appData.recipes.find(r => r.id === dishId);
                dish.stock -= 1;
            }

            const total = menu.price;
            const commission = total * 0.25;

            appData.sales.push({
                id: generateId('sale'),
                date: new Date().toISOString(),
                employeeId: emp.id,
                employeeName: emp.name,
                itemName: menu.name,
                type: 'Menu',
                qty: 1,
                total,
                commission
            });
            saveData();
            showToast(`Menu vendu : "${menu.name}" par ${emp.name} (+${formatSeptims(commission)} Sep. de part).`, 'success');
            renderAll();
        }

        function deleteMenu(menuId) {
            const menu = appData.menus.find(m => m.id === menuId);
            if (!menu) return;
            openConfirmModal(
                'Supprimer un menu',
                `Voulez-vous supprimer le menu "${menu.name}" ?`,
                () => {
                    appData.menus = appData.menus.filter(m => m.id !== menuId);
                    saveData();
                    showToast(`Menu "${menu.name}" supprimé.`, 'info');
                    renderAll();
                }
            );
        }

        function renderCounter() {
            // Liste déroulante vendeurs
            const sellerSelect = document.getElementById('active-seller-select');
            const currentVal = sellerSelect.value;
            if (appData.employees.length === 0) {
                sellerSelect.innerHTML = `<option value="">Aucun employé</option>`;
            } else {
                sellerSelect.innerHTML = appData.employees.map(e => `<option value="${e.id}">${e.name} (${e.role})</option>`).join('');
                if (appData.employees.some(e => e.id === currentVal)) {
                    sellerSelect.value = currentVal;
                }
            }

            // Plats à la carte
            const dishesContainer = document.getElementById('counter-dishes-list');
            if (appData.recipes.length === 0) {
                dishesContainer.innerHTML = `<p class="text-amber-100/60 italic col-span-full">Aucun plat disponible.</p>`;
            } else {
                dishesContainer.innerHTML = appData.recipes.map(rec => `
                    <div class="tavern-card p-5 flex flex-col justify-between gap-4">
                        <div class="flex justify-between items-start gap-2">
                            <div>
                                <h4 class="text-lg font-bold text-amber-200">${rec.name}</h4>
                                <p class="font-cinzel text-amber-300 font-bold text-lg">${formatSeptims(rec.price)} Septims</p>
                            </div>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${rec.stock > 0 ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 'bg-red-950 text-red-300 border border-red-500/40'}">
                                Stock : ${rec.stock}
                            </span>
                        </div>
                        <button onclick="sellDish('${rec.id}')" ${rec.stock < 1 ? 'disabled' : ''} class="w-full py-2.5 rounded-lg font-cinzel font-bold text-sm transition ${rec.stock > 0 ? 'btn-gold' : 'bg-[#2a1d13] text-amber-100/30 border border-amber-500/10 cursor-not-allowed'}">
                            <i class="fa-solid fa-coins mr-1"></i> ${rec.stock > 0 ? 'Vendre ce plat' : 'Rupture de stock'}
                        </button>
                    </div>
                `).join('');
            }

            // Checkboxes plats pour création de menu
            const cbContainer = document.getElementById('menu-dishes-checkboxes');
            cbContainer.innerHTML = appData.recipes.map(rec => `
                <label class="flex items-center gap-2 bg-[#18100a] border border-amber-500/20 rounded-lg px-3 py-2 cursor-pointer hover:border-amber-400/50">
                    <input type="checkbox" value="${rec.id}" class="menu-dish-cb accent-amber-500 w-4 h-4">
                    <span class="text-sm text-amber-100">${rec.name}</span>
                </label>
            `).join('');

            // Menus existants
            const menusContainer = document.getElementById('counter-menus-list');
            if (appData.menus.length === 0) {
                menusContainer.innerHTML = `<p class="text-amber-100/60 italic col-span-full">Aucun menu composé pour le moment.</p>`;
            } else {
                menusContainer.innerHTML = appData.menus.map(menu => {
                    const includedDishes = menu.dishIds.map(id => {
                        const d = appData.recipes.find(r => r.id === id);
                        return d ? `${d.name} (Stock: ${d.stock})` : 'Plat supprimé';
                    });
                    const canSell = menu.dishIds.every(id => {
                        const d = appData.recipes.find(r => r.id === id);
                        return d && d.stock > 0;
                    });
                    return `
                        <div class="tavern-card-gold p-5 flex flex-col justify-between gap-4">
                            <div>
                                <div class="flex items-start justify-between">
                                    <div>
                                        <h4 class="text-xl font-bold text-amber-300">${menu.name}</h4>
                                        <p class="font-cinzel text-amber-200 font-bold text-lg">${formatSeptims(menu.price)} Septims</p>
                                    </div>
                                    <button onclick="deleteMenu('${menu.id}')" class="text-rose-400/70 hover:text-rose-300 p-1" title="Supprimer">
                                        <i class="fa-solid fa-trash-can"></i>
                                    </button>
                                </div>
                                <ul class="mt-3 space-y-1 text-sm text-amber-100/80">
                                    ${includedDishes.map(txt => `<li>• ${txt}</li>`).join('')}
                                </ul>
                            </div>
                            <button onclick="sellMenu('${menu.id}')" ${!canSell ? 'disabled' : ''} class="w-full py-2.5 rounded-lg font-cinzel font-bold text-sm transition ${canSell ? 'btn-gold' : 'bg-[#2a1d13] text-amber-100/30 border border-amber-500/10 cursor-not-allowed'}">
                                <i class="fa-solid fa-scroll mr-1"></i> ${canSell ? 'Vendre le menu' : 'Ingrédient/Plat manquant'}
                            </button>
                        </div>
                    `;
                }).join('');
            }
        }

        // 6. HISTORIQUE
        document.getElementById('history-filter-employee').addEventListener('change', renderHistory);

        function renderHistory() {
            const filterSelect = document.getElementById('history-filter-employee');
            const selectedFilter = filterSelect.value || 'all';

            // Met à jour les options du filtre
            const uniqueSellers = [...new Map(appData.sales.map(s => [s.employeeId, s.employeeName])).entries()];
            filterSelect.innerHTML = `<option value="all">Tous les employés</option>` +
                uniqueSellers.map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
            filterSelect.value = uniqueSellers.some(([id]) => id === selectedFilter) ? selectedFilter : 'all';

            const filteredSales = [...appData.sales]
                .filter(s => filterSelect.value === 'all' || s.employeeId === filterSelect.value)
                .sort((a, b) => new Date(b.date) - new Date(a.date));

            const tbody = document.getElementById('history-table-body');
            if (filteredSales.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" class="py-6 text-center text-amber-100/50 italic">Aucune vente trouvée.</td></tr>`;
                return;
            }

            tbody.innerHTML = filteredSales.map(s => `
                <tr class="hover:bg-amber-500/5">
                    <td class="py-3 px-4 text-sm text-amber-200/80 whitespace-nowrap">${formatDate(s.date)}</td>
                    <td class="py-3 px-4 font-semibold text-amber-100">${s.employeeName}</td>
                    <td class="py-3 px-4 text-amber-100">${s.itemName}</td>
                    <td class="py-3 px-4 text-center">
                        <span class="px-2 py-0.5 rounded text-xs font-bold ${s.type === 'Menu' ? 'bg-amber-900/60 text-amber-300 border border-amber-500/40' : 'bg-[#281b12] text-amber-200/90 border border-amber-500/20'}">${s.type}</span>
                    </td>
                    <td class="py-3 px-4 text-center">${s.qty}</td>
                    <td class="py-3 px-4 text-right font-cinzel font-bold text-amber-300">${formatSeptims(s.total)} Sep.</td>
                    <td class="py-3 px-4 text-right font-cinzel font-bold text-emerald-400">+${formatSeptims(s.commission)} Sep.</td>
                </tr>
            `).join('');
        }

        function confirmResetDemo() {
            openConfirmModal(
                'Réinitialiser les données',
                'Toutes vos modifications (employés, stocks, recettes, menus, ventes) seront remplacées par les données de démonstration initiales.',
                () => {
                    appData = getDefaultData();
                    saveData();
                    showToast('Données de démonstration réinitialisées.', 'info');
                    renderAll();
                }
            );
        }

        // Initialisation au chargement
        window.onload = function() {
            renderAll();
        };
    </script>
</body>
</html>
