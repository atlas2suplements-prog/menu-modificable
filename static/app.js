document.addEventListener('DOMContentLoaded', () => {
    const menuContainer = document.getElementById('menu-container');
    const addCategoryBtn = document.getElementById('add-category-btn');
    const saveMenuBtn = document.getElementById('save-menu-btn');
    const toast = document.getElementById('toast');

    const categoryTemplate = document.getElementById('category-template');
    const itemTemplate = document.getElementById('item-template');

    // Generate unique ID
    const generateId = () => Math.random().toString(36).substr(2, 9);

    // Load initial data
    const loadMenu = async () => {
        try {
            const response = await fetch('/api/menu');
            const data = await response.json();
            
            if (data && data.length > 0) {
                data.forEach(category => renderCategory(category));
            } else {
                // Si está vacío, añadimos una categoría por defecto
                addCategory();
            }
        } catch (error) {
            console.error('Error loading menu:', error);
            addCategory(); // Fallback
        }
    };

    // Render a category from data or empty
    const renderCategory = (data = null) => {
        const id = data ? data.id : generateId();
        const clone = categoryTemplate.content.cloneNode(true);
        const categoryElement = clone.querySelector('.category-card');
        
        categoryElement.dataset.id = id;
        
        const nameInput = categoryElement.querySelector('.category-name-input');
        if (data) nameInput.value = data.name;

        // Add event listeners
        categoryElement.querySelector('.add-item-btn').addEventListener('click', () => {
            renderItem(categoryElement.querySelector('.items-list'));
        });

        categoryElement.querySelector('.delete-category-btn').addEventListener('click', () => {
            if (confirm('¿Seguro que deseas eliminar esta categoría y todos sus productos?')) {
                categoryElement.remove();
            }
        });

        // Render existing items
        if (data && data.items) {
            const itemsList = categoryElement.querySelector('.items-list');
            data.items.forEach(item => renderItem(itemsList, item));
        }

        menuContainer.appendChild(categoryElement);
    };

    // Render an item inside a category
    const renderItem = (container, data = null) => {
        const id = data ? data.id : generateId();
        const clone = itemTemplate.content.cloneNode(true);
        const itemElement = clone.querySelector('.item-row');
        
        itemElement.dataset.id = id;

        if (data) {
            itemElement.querySelector('.item-name').value = data.name;
            itemElement.querySelector('.item-price').value = data.price;
            itemElement.querySelector('.item-desc').value = data.description;
            itemElement.querySelector('.item-available').checked = data.available;
        }

        itemElement.querySelector('.delete-item-btn').addEventListener('click', () => {
            itemElement.remove();
        });

        container.appendChild(itemElement);
    };

    // Collect all data from the DOM
    const collectData = () => {
        const data = [];
        const categories = menuContainer.querySelectorAll('.category-card');
        
        categories.forEach(catEl => {
            const catName = catEl.querySelector('.category-name-input').value.trim();
            if (!catName) return; // Skip empty categories

            const items = [];
            const itemEls = catEl.querySelectorAll('.item-row');
            
            itemEls.forEach(itemEl => {
                const name = itemEl.querySelector('.item-name').value.trim();
                const price = parseFloat(itemEl.querySelector('.item-price').value) || 0;
                const desc = itemEl.querySelector('.item-desc').value.trim();
                const available = itemEl.querySelector('.item-available').checked;

                if (name) {
                    items.push({
                        id: itemEl.dataset.id,
                        name: name,
                        price: price,
                        description: desc,
                        available: available
                    });
                }
            });

            data.push({
                id: catEl.dataset.id,
                name: catName,
                items: items
            });
        });

        return data;
    };

    // Save menu to server
    const saveMenu = async () => {
        const data = collectData();
        const originalText = saveMenuBtn.textContent;
        saveMenuBtn.textContent = 'Guardando...';
        saveMenuBtn.disabled = true;

        try {
            const response = await fetch('/api/menu', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                showToast('Menú guardado exitosamente');
            } else {
                showToast('Error al guardar', true);
            }
        } catch (error) {
            console.error('Error saving menu:', error);
            showToast('Error de conexión', true);
        } finally {
            saveMenuBtn.textContent = originalText;
            saveMenuBtn.disabled = false;
        }
    };

    const showToast = (message, isError = false) => {
        toast.textContent = message;
        toast.style.background = isError ? 'var(--danger)' : 'var(--success)';
        toast.classList.remove('hidden');
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    };

    const addCategory = () => renderCategory();

    // Event Listeners
    addCategoryBtn.addEventListener('click', addCategory);
    saveMenuBtn.addEventListener('click', saveMenu);

    // Init
    loadMenu();
});
