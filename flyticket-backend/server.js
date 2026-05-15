const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const citySchema = new mongoose.Schema({
    city_id: { type: String, required: true, unique: true },
    city_name: { type: String, required: true }
});

const flightSchema = new mongoose.Schema({
    flight_id: { type: String, required: true, unique: true },
    from_city: { type: String, required: true },
    to_city: { type: String, required: true },
    departure_time: { type: Date, required: true },
    arrival_time: { type: Date, required: true },
    price: { type: Number, required: true },
    seats_total: { type: Number, required: true },
    seats_available: { type: Number, required: true }
});

const ticketSchema = new mongoose.Schema({
    ticket_id: { type: String, required: true, unique: true },
    passenger_name: { type: String, required: true },
    passenger_surname: { type: String, required: true },
    passenger_email: { type: String, required: true },
    flight_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Flight', required: true },
    seat_number: { type: String }
});

const adminSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const City = mongoose.model('City', citySchema);
const Flight = mongoose.model('Flight', flightSchema);
const Ticket = mongoose.model('Ticket', ticketSchema);
const Admin = mongoose.model('Admin', adminSchema);

const getHourRange = (dateString) => {
    const date = new Date(dateString);
    const startHour = new Date(date);
    startHour.setMinutes(0, 0, 0);
    const endHour = new Date(date);
    endHour.setMinutes(59, 59, 999);
    return { startHour, endHour };
};

app.post('/admin/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const admin = await Admin.findOne({ username });
        if (admin && await bcrypt.compare(password, admin.password)) {
            res.json({ message: "Login successful", success: true });
        } else {
            res.status(401).json({ error: "Invalid username or password" });
        }
    } catch (err) {
        res.status(500).json({ error: "Internal server error" });
    }
});

app.post('/flights', async (req, res) => {
    try {
        const { flight_id, from_city, to_city, departure_time, arrival_time, price, seats_total } = req.body;
        const depRange = getHourRange(departure_time);
        const arrRange = getHourRange(arrival_time);

        const depConflict = await Flight.findOne({
            from_city: from_city,
            departure_time: { $gte: depRange.startHour, $lte: depRange.endHour }
        });
        if (depConflict) return res.status(400).json({ error: "Another flight is already departing from this city at this hour." });

        const arrConflict = await Flight.findOne({
            to_city: to_city,
            arrival_time: { $gte: arrRange.startHour, $lte: arrRange.endHour }
        });
        if (arrConflict) return res.status(400).json({ error: "Another flight is already arriving at this city at this hour." });

        const newFlight = new Flight({
            flight_id, from_city, to_city, departure_time, arrival_time, price,
            seats_total, seats_available: seats_total
        });
        await newFlight.save();
        res.status(201).json(newFlight);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/flights', async (req, res) => {
    try {
        const flights = await Flight.find();
        res.json(flights);
    } catch (err) {
        res.status(500).json({ error: "Could not fetch flights" });
    }
});

app.put('/flights/:id', async (req, res) => {
    try {
        const updated = await Flight.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: "Update failed" });
    }
});

app.delete('/flights/:id', async (req, res) => {
    try {
        await Flight.findByIdAndDelete(req.params.id);
        res.json({ message: "Flight deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete flight" });
    }
});

app.post('/tickets', async (req, res) => {
    try {
        const { ticket_id, passenger_name, passenger_surname, passenger_email, flight_id, seat_number } = req.body;
        const flight = await Flight.findById(flight_id);
        if (!flight || flight.seats_available <= 0) {
            return res.status(400).json({ error: "Flight is full or not found" });
        }
        const newTicket = new Ticket({ ticket_id, passenger_name, passenger_surname, passenger_email, flight_id, seat_number });
        await newTicket.save();
        flight.seats_available -= 1;
        await flight.save();
        res.status(201).json(newTicket);
    } catch (err) {
        res.status(500).json({ error: "Ticket booking failed" });
    }
});

app.get('/all-tickets', async (req, res) => {
    try {
        const tickets = await Ticket.find().populate('flight_id');
        res.json(tickets);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch bookings" });
    }
});

app.delete('/tickets/:id', async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) {
            return res.status(404).json({ error: "Ticket not found" });
        }
        const flight = await Flight.findById(ticket.flight_id);
        if (flight) {
            flight.seats_available += 1;
            await flight.save();
        }
        await Ticket.findByIdAndDelete(req.params.id);
        res.json({ message: "Ticket cancelled successfully" });
    } catch (err) {
        res.status(500).json({ error: "Failed to cancel ticket" });
    }
});

const PORT = 3000;
const MONGO_URI = 'mongodb://localhost:27017/flyticket';
mongoose.connect(MONGO_URI).then(async () => {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
        const hashedPassword = await bcrypt.hash("admin123", 10);
        await Admin.create({ username: "admin", password: hashedPassword });
    }
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}).catch(err => console.error(err));