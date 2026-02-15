document.addEventListener('DOMContentLoaded', () => {
    // 1. Rejestracja elementów DOM
    const grid = document.getElementById('equipmentGrid');
    const priceRange = document.getElementById('priceRange');
    const priceValue = document.getElementById('priceValue');
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    const dateError = document.getElementById('dateError');
    const chips = document.querySelectorAll('.chip');

    // Stan filtrów
    let currentType = null;
    let maxPrice = 150;

    // Ustawienie minimalnej daty na dzisiaj
    const today = new Date().toISOString().split('T')[0];
    if(startDateInput) startDateInput.min = today;
    if(endDateInput) endDateInput.min = today;

    /* POBIERANIE DANYCH Z BACKENDU */
    async function loadEquipment() {
        if (!grid) return;

        try {
            const params = new URLSearchParams();
            
            // Filtr typu
            if (currentType) params.append('type', currentType);
            
            // Filtr ceny
            params.append('max_price', maxPrice);

            // Filtr dat
            const start = startDateInput.value;
            const end = endDateInput.value;
            if (start && end) {
                if (end < start) {
                    dateError.style.display = 'block';
                    return;
                }
                dateError.style.display = 'none';
                params.append('start_date', start);
                params.append('end_date', end);
            }

            // Zapytanie do API
            const res = await fetch(`/ski_equipment?${params.toString()}`);
            if (!res.ok) throw new Error('Błąd serwera');
            
            const data = await res.json();
            renderEquipment(data);

        } catch (err) {
            console.error("Błąd ładowania:", err);
            grid.innerHTML = '<p class="error">Nie udało się połączyć z serwerem. Upewnij się, że backend działa.</p>';
        }
    }

    /* RENDEROWANIE KART W HTML */
    function renderEquipment(items) {
        grid.innerHTML = '';

        if (!items || items.length === 0) {
            grid.innerHTML = '<p class="no-results">Brak dostępnego sprzętu dla wybranych filtrów.</p>';
            return;
        }

        items.forEach(item => {
            const article = document.createElement('article');
            article.className = 'product-card';
    
            const imgSrc = item.image_url || 'images/placeholder-ski.jpg';

            article.innerHTML = `
                <div class="image-wrapper">
                    <img src="${imgSrc}" alt="${item.model}" loading="lazy">
                </div>
                <div class="card-details">
                    <div class="card-title-row">
                        <div>
                            <h3>${item.model}</h3>
                            <p class="brand-info">${item.brand || 'Marka'} • ${item.type}</p>
                        </div>
                        <div class="price-tag">
                            <span class="amount">${item.price_per_day} zł</span>
                            <span class="unit">za dzień</span>
                        </div>
                    </div>
                    <button class="btn-rent" onclick="goToReservation(${item.id})">
                        Wypożycz teraz
                    </button>
                </div>
            `;
            grid.appendChild(article);
        });
    }

    /* EVENT LISTENERS */

    // Suwak ceny
    if (priceRange) {
        priceRange.addEventListener('input', (e) => {
            maxPrice = e.target.value;
            priceValue.textContent = maxPrice;
        });
        priceRange.addEventListener('change', loadEquipment);
    }

    // Kategorie
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            chips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');

            const label = chip.textContent.toLowerCase().trim();
            const typeMap = {
                'narty': 'ski',
                'snowboard': 'snowboard',
                'buty': 'boots',
                'wszystko': null
            };

            currentType = typeMap[label];
            loadEquipment();
        });
    });

    // Daty
    [startDateInput, endDateInput].forEach(input => {
        if (input) {
            input.addEventListener('change', () => {
                if (startDateInput.value && endDateInput.value) {
                    loadEquipment();
                }
            });
        }
    });

    // Pierwsze wczytanie danych
    loadEquipment();
});

// Funkcja globalna (poza DOMContentLoaded, żeby onclick w HTML ją widział)
function goToReservation(skiId) {
    const start = document.getElementById('startDate').value;
    const end = document.getElementById('endDate').value;
    
    let url = `reservation.html?ski_id=${skiId}`;
    if (start && end) url += `&start=${start}&end=${end}`;
    
    window.location.href = url;
}