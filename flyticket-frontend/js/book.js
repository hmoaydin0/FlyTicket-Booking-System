const API_BASE_URL = 'http://localhost:3000';
const urlParams = new URLSearchParams(window.location.search);
const flightId = urlParams.get('flight_id');

let selectedFlight = null;
let bookedSeats = [];
let currentlySelectedSeat = null;
let paymentModalInstance = null;

if (!flightId) {
    window.location.href = 'index.html';
} else {
    initializeBookingPage();
}

async function initializeBookingPage() {
    try {
        const flightRes = await fetch(`${API_BASE_URL}/flights`);
        const flights = await flightRes.json();
        selectedFlight = flights.find(f => f._id === flightId);
        
        if (!selectedFlight) {
            window.location.href = 'index.html';
            return;
        }

        document.getElementById('flight_info_badge').innerText = `${selectedFlight.flight_id} (${selectedFlight.from_city} ➔ ${selectedFlight.to_city})`;

        const ticketRes = await fetch(`${API_BASE_URL}/all-tickets`);
        const allTickets = await ticketRes.json();
        
        bookedSeats = allTickets
            .filter(t => t.flight_id && t.flight_id._id === flightId && t.seat_number)
            .map(t => t.seat_number);

        generateSeatMap();
        paymentModalInstance = new bootstrap.Modal(document.getElementById('paymentModal'));

    } catch (error) {
        console.error(error);
    }
}

function generateSeatMap() {
    const seatMapContainer = document.getElementById('seatMap');
    seatMapContainer.innerHTML = '';
    
    const rows = 10;
    const lettersLeft = ['A', 'B', 'C'];
    const lettersRight = ['D', 'E', 'F'];

    for (let r = 1; r <= rows; r++) {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'seat-row';

        lettersLeft.forEach(letter => {
            rowDiv.appendChild(createSeatElement(`${r}${letter}`));
        });

        const aisle = document.createElement('div');
        aisle.className = 'aisle';
        rowDiv.appendChild(aisle);

        lettersRight.forEach(letter => {
            rowDiv.appendChild(createSeatElement(`${r}${letter}`));
        });

        seatMapContainer.appendChild(rowDiv);
    }
}

function createSeatElement(seatId) {
    const seatDiv = document.createElement('div');
    seatDiv.innerText = seatId;
    
    if (bookedSeats.includes(seatId)) {
        seatDiv.className = 'seat booked';
        seatDiv.title = "Already Booked";
    } else {
        seatDiv.className = 'seat available';
        seatDiv.onclick = () => selectSeat(seatId, seatDiv);
    }
    
    return seatDiv;
}

function selectSeat(seatId, seatElement) {
    const prevSelected = document.querySelector('.seat.selected');
    if (prevSelected) {
        prevSelected.classList.remove('selected');
        prevSelected.classList.add('available');
    }

    seatElement.classList.remove('available');
    seatElement.classList.add('selected');
    currentlySelectedSeat = seatId;

    document.getElementById('seat_number').value = seatId;
    document.getElementById('seat_display_alert').innerHTML = `<strong>Selected Seat:</strong> <span class="fs-5">${seatId}</span>`;
    document.getElementById('seat_display_alert').className = "alert alert-success mt-4";
    
    document.getElementById('submitBtn').disabled = false;
}

document.getElementById('bookingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentlySelectedSeat) return;
    
    document.getElementById('modalPriceDisplay').innerText = `${selectedFlight.price} TRY`;
    paymentModalInstance.show();
});

document.getElementById('paymentForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const payBtn = document.getElementById('payBtn');
    payBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...';
    payBtn.disabled = true;

    await new Promise(resolve => setTimeout(resolve, 1500));

    const ticket_id = 'TKT-' + Math.floor(Math.random() * 1000000);
    const ticketData = {
        ticket_id: ticket_id,
        passenger_name: document.getElementById('passenger_name').value,
        passenger_surname: document.getElementById('passenger_surname').value,
        passenger_email: document.getElementById('passenger_email').value,
        flight_id: flightId,
        seat_number: currentlySelectedSeat
    };

    try {
        const response = await fetch(`${API_BASE_URL}/tickets`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ticketData)
        });
        
        if (response.ok) {
            paymentModalInstance.hide();
            const query = new URLSearchParams({
                ticket_id: ticket_id,
                name: ticketData.passenger_name,
                surname: ticketData.passenger_surname,
                from_city: selectedFlight.from_city,
                to_city: selectedFlight.to_city,
                flight_no: selectedFlight.flight_id,
                time: selectedFlight.departure_time,
                seat: currentlySelectedSeat
            }).toString();
            
            window.location.href = `confirmation.html?${query}`;
        } else {
            const result = await response.json();
            alert(`Booking failed: ${result.error}`);
            payBtn.innerHTML = 'Pay Now';
            payBtn.disabled = false;
        }
    } catch (error) {
        alert("Server error. Please try again later.");
        payBtn.innerHTML = 'Pay Now';
        payBtn.disabled = false;
    }
});