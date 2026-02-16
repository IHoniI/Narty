const reserveForm = document.getElementById('reserveForm');

async function getSkiInfo() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Pobieramy dane sprzętu
        const res = await fetch(`/ski_equipment?${urlParams.toString()}`);
        if (!res.ok) throw new Error('Błąd serwera');
            
        const data = await res.json();
        
        // Renderujemy, przekazując dane oraz parametry URL do wypełnienia dat
        renderReservingEQ(data[0], urlParams);
    } catch (err) {
        console.error("Błąd ładowania:", err);
        reserveForm.innerHTML = '<p class="error">Nie udało się załadować danych sprzętu.</p>';
    }
}

function renderReservingEQ(info, urlParams) {
    if (!info) {
        reserveForm.innerHTML = '<p class="no-results">Podany sprzęt nie istnieje</p>';
        return;
    }

    // Pobieramy daty z URL (jeśli istnieją)
    const urlStart = urlParams.get('start') || '';
    const urlEnd = urlParams.get('end') || '';

    const imgSrc = info.image_url || 'images/placeholder.jpg';

    reserveForm.innerHTML = `
        <form id="reservationForm">
            <div class="image-wrapper">
                <img src="${imgSrc}" alt="${info.model}" loading="lazy">
            </div>

            <div class="card-details">
                <div class="card-title-row">
                    <div>
                        <h3>${info.model}</h3>
                        <p class="brand-info">${info.brand || ''} • ${info.type}</p>
                    </div>
                    <div class="price-tag">
                        <span class="amount">${info.price_per_day} zł</span>
                        <span class="unit">za dzień</span>
                    </div>
                </div>
            </div>

            <div class="filter-group">
                <label>Czas rezerwacji</label>
                <div class="date-range-container">
                    <div class="date-input-wrapper">
                        <span class="date-label">Od:</span>
                        <input type="date" id="startDate" class="date-picker" value="${urlStart}" required>
                    </div>
                    <div class="date-input-wrapper">
                        <span class="date-label">Do:</span>
                        <input type="date" id="endDate" class="date-picker" value="${urlEnd}" required>
                    </div>
                </div>
                <p id="dateError" style="color: #ff4d4d; display: none; font-size: 0.75rem; margin-top: 5px;">
                    Data końcowa musi być późniejsza niż początkowa!
                </p>
            </div>
            
            <button type="submit" class="btn-submit">Potwierdź rezerwację</button>
        </form>
    `;

    setupDateProtection();
}

function setupDateProtection() {
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    const dateError = document.getElementById('dateError');
    const form = document.getElementById('reservationForm');

    // 1. Blokada dat wstecznych (min = dzisiaj)
    const today = new Date().toISOString().split('T')[0];
    startDateInput.min = today;
    endDateInput.min = today;

    startDateInput.addEventListener('change', () => {
        endDateInput.min = startDateInput.value;
        validateDates();
    });

    endDateInput.addEventListener('change', validateDates);

    function validateDates() {
        const start = startDateInput.value;
        const end = endDateInput.value;

        if (start && end && end < start) {
            dateError.style.display = 'block';
            return false;
        } else {
            dateError.style.display = 'none';
            return true;
        }
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!validateDates()) return;

        const params = new URLSearchParams(window.location.search);
        const ski_id = params.get('id');

        const start_date = document.getElementById('startDate').value;
        const end_date = document.getElementById('endDate').value;

        if (!ski_id || !start_date || !end_date) {
            alert("Uzupełnij wszystkie dane!");
            return;
        }

        try {
            const response = await fetch('/reservations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ski_id, start_date, end_date})
            });

            const data = await response.json();

            if(response.ok) {
                alert('Wypożyczono Sprzęt!');
            } else {
                const errorMsg = data.error || 'Wystąpił nieoczekiwany błąd';
                alert(errorMsg);
            }


        } catch (err) {
            alert('Błąd wypożyczenia, spróbuj ponownie')
        }
    });
}

getSkiInfo();