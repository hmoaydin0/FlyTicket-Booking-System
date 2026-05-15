const API_BASE_URL = 'http://localhost:3000';
let allFlights = [];

const citiesOfTurkey = ["Adana", "Adiyaman", "Afyonkarahisar", "Agri", "Amasya", "Ankara", "Antalya", "Artvin", "Aydin", "Balikesir", "Bilecik", "Bingol", "Bitlis", "Bolu", "Burdur", "Bursa", "Canakkale", "Cankiri", "Corum", "Denizli", "Diyarbakir", "Edirne", "Elazig", "Erzincan", "Erzurum", "Eskisehir", "Gaziantep", "Giresun", "Gumushane", "Hakkari", "Hatay", "Isparta", "Mersin", "Istanbul", "Izmir", "Kars", "Kastamonu", "Kayseri", "Kirklareli", "Kirsehir", "Kocaeli", "Konya", "Kutahya", "Malatya", "Manisa", "Kahramanmaras", "Mardin", "Mugla", "Mus", "Nevsehir", "Nigde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdag", "Tokat", "Trabzon", "Tunceli", "Sanliurfa", "Usak", "Van", "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman", "Kirikkale", "Batman", "Sirnak", "Bartin", "Ardahan", "Igdir", "Yalova", "Karabuk", "Kilis", "Osmaniye", "Duzce"];

document.addEventListener('DOMContentLoaded', async () => {
    await fetchFlights();
    populateCityDropdowns();
    renderFlightCards(allFlights);
});

async function fetchFlights() {
    try {
        const response = await fetch(`${API_BASE_URL}/flights`);
        if (!response.ok) throw new Error("Could not connect to the server");
        allFlights = await response.json();
    } catch (error) {
        console.error(error);
    }
}

function populateCityDropdowns() {
    const fromSelect = document.getElementById('search_from');
    const toSelect = document.getElementById('search_to');
    fromSelect.innerHTML = '<option value="">Select Origin...</option>';
    toSelect.innerHTML = '<option value="">Select Destination...</option>';
    citiesOfTurkey.sort().forEach(city => {
        fromSelect.innerHTML += `<option value="${city}">${city}</option>`;
        toSelect.innerHTML += `<option value="${city}">${city}</option>`;
    });
}

function renderFlightCards(flights) {
    const container = document.getElementById('flightResults');
    container.innerHTML = '';
    if (flights.length === 0) {
        container.innerHTML = '<div class="col-12 text-center py-5 text-muted">No flights found matching your criteria.</div>';
        return;
    }
    flights.forEach(flight => {
        const depTime = new Date(flight.departure_time).toLocaleString();
        const arrTime = new Date(flight.arrival_time).toLocaleString();
        container.innerHTML += `
            <div class="col-md-6 col-lg-4">
                <div class="card h-100 shadow-sm border-0">
                    <div class="card-body">
                        <div class="d-flex justify-content-between mb-2">
                            <h5 class="card-title text-primary">${flight.from_city} ➔ ${flight.to_city}</h5>
                            <span class="badge bg-success fs-6">${flight.price} TRY</span>
                        </div>
                        <p class="card-text mb-1"><strong>Departure:</strong> ${depTime}</p>
                        <p class="card-text mb-1"><strong>Arrival:</strong> ${arrTime}</p>
                        <p class="card-text mb-3 text-muted">Seats Available: ${flight.seats_available} / ${flight.seats_total}</p>
                        <a href="flight.html?flight_id=${flight._id}" class="btn btn-outline-primary w-100">Book Ticket</a>
                    </div>
                </div>
            </div>`;
    });
}

document.getElementById('searchFlightForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const from = document.getElementById('search_from').value;
    const to = document.getElementById('search_to').value;
    const date = document.getElementById('search_date').value;
    const filtered = allFlights.filter(f => {
        const fDate = new Date(f.departure_time).toISOString().split('T')[0];
        return f.from_city === from && f.to_city === to && fDate === date;
    });
    renderFlightCards(filtered);
});