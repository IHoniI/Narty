document.addEventListener('DOMContentLoaded', () => {
    // 1. Rejestracja elementów DOM
    const grid = document.getElementById('reservationsList');
    const chips = document.querySelectorAll('.chip');
    const totalSpent = document.getElementById('totalSpent')

    let currentFilter = 'all'

    /* POBIERANIE DANYCH Z BACKENDU */
    async function loadReservations() {
        if (!grid) return;

        try {
            // Zapytanie do API
            const res = await fetch('/reservations');
            if (!res.ok) throw new Error('Błąd serwera');

            const allItems = await res.json();
            
            // Filtrowanie po typie rezerwacji
            const dataToRender = getFilteredData(allItems, currentFilter);

            renderReservations(dataToRender);

        } catch (err) {
            console.error("Błąd ładowania:", err);
            grid.innerHTML = '<p class="error">Nie udało się połączyć z serwerem. Upewnij się, że backend działa.</p>';
        }
    }

    /* RENDEROWANIE KART W HTML */
    function renderReservations(items) {
        grid.innerHTML = '';

        if (!items || items.length === 0) {
            grid.innerHTML = '<p class="no-results">Brak dostępnego sprzętu dla wybranych filtrów.</p>';
            return;
        }

        let total = 0;

        items.forEach(item => {
            const article = document.createElement('article');
            article.className = 'product-card';

            total += Number(item.total_price)

            const isCancelled = item.status === 'cancelled';
            
            const statusTag = isCancelled ? 'Anulowano' : 'Zarezerwowano';
            const tagStyle = isCancelled ? 'background: #94a3b8;' : ''; // Szary dla anulowanych
            
            const actionButton = isCancelled 
                ? `<button class="btn-rent" style="background: var(--text-muted);" onclick="deleteReservation(${item.id})">
                    Usuń rezerwację z historii
                </button>`
                : `<button class="btn-rent" style="background: #e11d48;" onclick="cancelReservation(${item.id})">
                    Anuluj rezerwację
                </button>`;
    
            article.innerHTML = `
        <div class="card-details">
            <div class="tag" style="${tagStyle}">${statusTag}</div>
            <br>
            <div class="card-title-row">
                <div>
                    <h3>${item.model}</h3>
                    <p class="brand-info">ID Rezerwacji: #<span>${item.id}</span></p>
                </div>
                <div class="price-tag">
                    <span class="amount">${item.total_price} zł</span>
                    <span class="unit">razem</span>
                </div>
            </div>

            <div class="specs">
                <div class="spec-item">
                    <span>OD</span>
                    <strong>${new Date(item.start_date).toLocaleDateString('pl-PL')}</strong>
                </div>
                <div class="spec-item">
                    <span>DO</span>
                    <strong>${new Date(item.end_date).toLocaleDateString('pl-PL')}</strong>
                </div>
            </div>

            ${actionButton} 
        </div>
        `;
        grid.appendChild(article);
        });

        totalSpent.textContent = String(total) + " zł";

    }

    // Kategorie
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            chips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');

            const label = chip.textContent.toLowerCase().trim();
            
            // Mapujemy etykiety przycisków na techniczne klucze filtrów
            const filterMap = {
                'wszystkie': 'all',
                'nadchodzące': 'upcoming',
                'historia': 'history',
                'anulowane': 'cancelled'
            };

            currentFilter = filterMap[label] || 'all';
            loadReservations();
        });
    });

    function getFilteredData(items, filter) {
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        return items.filter(item => {
            const startDate = new Date(item.start_date);
            const endDate = new Date(item.end_date);

            switch (filter) {
                case 'cancelled':
                    return item.status === 'cancelled';
                
                case 'upcoming':
                    // Rezerwacje przyszłe i od dzisiaj
                    return item.status === 'reserved' && startDate >= now;
                
                case 'history':
                    // Rezerwacje, które już się zakończyły
                    return item.status === 'reserved' && endDate < now;
                
                case 'all':
                default:
                    return true;
            }
        });
    }
    loadReservations();

})

async function cancelReservation(id){
    if (!confirm('Czy napewno chcesz anulować rezerwację?')) return;

    try {
        const response = await fetch (`/reservations/${id}`, {
            method: "PATCH"
        });

        if (response.ok) {
            // Jeśli anulowano odświerz stronę
            window.location.reload()
        } else {
            const err = await response.json();
            alert(err.error);
        }
    } catch (err) {
        alert("Nie udało się połączyć z serwerem. Spróbuj później.");
        console.error("Błąd podczas anulowania:", err);
    }
}

async function deleteReservation(id){
    if (!confirm('Czy napewno chcesz usunąć rezerwację z historii?')) return;

    try {
        const response = await fetch (`/reservations/${id}`, {
            method: "DELETE"
        });

        if (response.ok) {
            // Jeśli usunięto odświerz stronę
            window.location.reload()
        } else {
            const err = await response.json();
            alert(err.error);
        }
    } catch (err) {
        alert("Nie udało się połączyć z serwerem. Spróbuj później.");
        console.error("Wystąpił błąd podczas usuwania:", err);
    }
}