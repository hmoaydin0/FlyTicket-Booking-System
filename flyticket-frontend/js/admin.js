const API_BASE_URL = 'http://localhost:3000';
const citiesOfTurkey = ["Adana", "Adiyaman", "Afyonkarahisar", "Agri", "Amasya", "Ankara", "Antalya", "Artvin", "Aydin", "Balikesir", "Bilecik", "Bingol", "Bitlis", "Bolu", "Burdur", "Bursa", "Canakkale", "Cankiri", "Corum", "Denizli", "Diyarbakir", "Edirne", "Elazig", "Erzincan", "Erzurum", "Eskisehir", "Gaziantep", "Giresun", "Gumushane", "Hakkari", "Hatay", "Isparta", "Mersin", "Istanbul", "Izmir", "Kars", "Kastamonu", "Kayseri", "Kirklareli", "Kirsehir", "Kocaeli", "Konya", "Kutahya", "Malatya", "Manisa", "Kahramanmaras", "Mardin", "Mugla", "Mus", "Nevsehir", "Nigde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdag", "Tokat", "Trabzon", "Tunceli", "Sanliurfa", "Usak", "Van", "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman", "Kirikkale", "Batman", "Sirnak", "Bartin", "Ardahan", "Igdir", "Yalova", "Karabuk", "Kilis", "Osmaniye", "Duzce"];

if (localStorage.getItem('isAdmin') !== 'true' && !window.location.href.includes('login.html')) {
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    populateAdminCityDropdowns();
    loadFlights();
    loadBookings();
});

function populateAdminCityDropdowns() {
    const fromSelect = document.getElementById('from_city');
    const toSelect = document.getElementById('to_city');
    citiesOfTurkey.sort().forEach(city => {
        fromSelect.innerHTML += `<option value="${city}">${city}</option>`;
        toSelect.innerHTML += `<option value="${city}">${city}</option>`;
    });
}

async function loadFlights() {
    try {
        const response = await fetch(`${API_BASE_URL}/flights`);
        const flights = await response.json();
        const tableBody = document.getElementById('flightTableBody');
        tableBody.innerHTML = '';
        flights.forEach(f => {
            tableBody.innerHTML += `
                <tr>
                    <td>${f.flight_id}</td>
                    <td>${f.from_city}</td>
                    <td>${f.to_city}</td>
                    <td>${new Date(f.departure_time).toLocaleString()}</td>
                    <td>${f.price} TRY</td>
                    <td>
                        <button class="btn btn-sm btn-warning" onclick="editFlight('${f._id}')">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteFlight('${f._id}')">Delete</button>
                    </td>
                </tr>`;
        });
    } catch (error) {
        console.error(error);
    }
}

async function loadBookings() {
    try {
        const response = await fetch(`${API_BASE_URL}/all-tickets`);
        const tickets = await response.json();
        const tableBody = document.getElementById('bookingTableBody');
        tableBody.innerHTML = '';
        tickets.forEach(t => {
            tableBody.innerHTML += `
                <tr>
                    <td>${t.ticket_id}</td>
                    <td>${t.passenger_name} ${t.passenger_surname}</td>
                    <td>${t.passenger_email}</td>
                    <td>${t.flight_id ? t.flight_id.flight_id : 'N/A'}</td>
                    <td>${t.seat_number}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteTicket('${t._id}')">Cancel</button>
                    </td>
                </tr>`;
        });
    } catch (error) {
        console.error(error);
    }
}

document.getElementById('flightForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('editing_id').value;
    const data = {
        flight_id: document.getElementById('flight_id').value,
        from_city: document.getElementById('from_city').value,
        to_city: document.getElementById('to_city').value,
        departure_time: document.getElementById('departure_time').value,
        arrival_time: document.getElementById('arrival_time').value,
        price: Number(document.getElementById('price').value),
        seats_total: Number(document.getElementById('seats_total').value),
        seats_available: Number(document.getElementById('seats_total').value)
    };

    if (data.from_city === data.to_city) {
        alert("Origin and Destination cannot be the same city.");
        return;
    }

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE_URL}/flights/${id}` : `${API_BASE_URL}/flights`;

    try {
        const response = await fetch(url, {
            method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        });
        if (response.ok) {
            alert(id ? "Flight updated!" : "Flight created!");
            resetForm();
            loadFlights();
        } else {
            const err = await response.json();
            alert(err.error);
        }
    } catch (error) {
        alert("Server error.");
    }
});

async function editFlight(mongoId) {
    try {
        const response = await fetch(`${API_BASE_URL}/flights`);
        const flights = await response.json();
        const f = flights.find(item => item._id === mongoId);
        
        document.getElementById('editing_id').value = f._id;
        document.getElementById('flight_id').value = f.flight_id;
        document.getElementById('from_city').value = f.from_city;
        document.getElementById('to_city').value = f.to_city;
        
        const depDate = new Date(f.departure_time);
        depDate.setMinutes(depDate.getMinutes() - depDate.getTimezoneOffset());
        document.getElementById('departure_time').value = depDate.toISOString().slice(0, 16);
        
        const arrDate = new Date(f.arrival_time);
        arrDate.setMinutes(arrDate.getMinutes() - arrDate.getTimezoneOffset());
        document.getElementById('arrival_time').value = arrDate.toISOString().slice(0, 16);
        
        document.getElementById('price').value = f.price;
        document.getElementById('seats_total').value = f.seats_total;
        
        document.getElementById('submitBtn').innerText = "Update Flight";
        document.getElementById('cancelBtn').classList.remove('d-none');
    } catch (error) {
        console.error(error);
    }
}

function resetForm() {
    document.getElementById('flightForm').reset();
    document.getElementById('editing_id').value = '';
    document.getElementById('submitBtn').innerText = "Create Flight";
    document.getElementById('cancelBtn').classList.add('d-none');
}

async function deleteFlight(id) {
    if (!confirm("Are you sure you want to delete this flight?")) return;
    try {
        const response = await fetch(`${API_BASE_URL}/flights/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert("Flight deleted successfully.");
            loadFlights();
        } else {
            alert("Delete failed.");
        }
    } catch (error) {
        alert("Server error during deletion.");
    }
}

async function deleteTicket(id) {
    if (!confirm("Are you sure you want to cancel this booking? The seat will be released.")) return;
    try {
        const response = await fetch(`${API_BASE_URL}/tickets/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert("Ticket cancelled and seat released successfully.");
            loadBookings();
            loadFlights();
        } else {
            alert("Cancellation failed.");
        }
    } catch (error) {
        alert("Server error during cancellation.");
    }
}

function logout() {
    localStorage.removeItem('isAdmin');
    window.location.href = 'login.html';
}