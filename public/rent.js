const grid = document.getElementById('equipmentGrid');

let currentType = null;

/* =============================
   FETCH SPRZĘTU Z BACKENDU
============================= */
async function loadEquipment() {
    try {
        const params = new URLSearchParams();

        if (currentType) {
            params.append('type', currentType);
        }

        const res = await fetch(`/ski_equipment?${params.toString()}`);
        const data = await res.json();

        renderEquipment(data);
    } catch (err) {
        console.error(err);
        grid.innerHTML = '<p>Błąd ładowania sprzętu</p>';
    }
}

/* =============================
   RENDER KART
============================= */
function renderEquipment(items) {
    grid.innerHTML = '';

    if (items.length === 0) {
        grid.innerHTML = '<p>Brak dostępnego sprzętu</p>';
        return;
    }

    items.forEach(item => {
        const article = document.createElement('article');
        article.className = 'product-card';

        article.innerHTML = `
            <div class="image-wrapper">
                <img src="${item.image_url}" alt="${item.model}">
            </div>

            <div class="card-details">
                <div class="card-title-row">
                    <div>
                        <h3>${item.model}</h3>
                        <p class="brand-info">${item.type} • rozmiar ${item.size}</p>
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

/* =============================
   PRZEJŚCIE DO REZERWACJI
============================= */
function goToReservation(skiId) {
    window.location.href = `reservation.html?ski_id=${skiId}`;
}

/* =============================
   FILTRY – TYP
============================= */
document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
        document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        const label = chip.textContent.toLowerCase();

        if (label === 'narty') currentType = 'ski';
        else if (label === 'snowboard') currentType = 'snowboard';
        else if (label === 'buty') currentType = 'boots';
        else currentType = null;

        loadEquipment();
    });
});

/* =============================
   START
============================= */
loadEquipment();
