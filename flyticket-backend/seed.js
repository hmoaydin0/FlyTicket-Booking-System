const mongoose = require('mongoose');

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

const Flight = mongoose.model('Flight', flightSchema);

const mockFlights = [
    {
        flight_id: "TK101",
        from_city: "Istanbul",
        to_city: "Ankara",
        departure_time: new Date("2026-06-15T10:00:00"),
        arrival_time: new Date("2026-06-15T11:15:00"),
        price: 1200,
        seats_total: 180,
        seats_available: 180
    },
    {
        flight_id: "TK102",
        from_city: "Izmir",
        to_city: "Antalya",
        departure_time: new Date("2026-06-15T10:00:00"),
        arrival_time: new Date("2026-06-15T11:30:00"),
        price: 1050,
        seats_total: 150,
        seats_available: 150
    },
    {
        flight_id: "TK103",
        from_city: "Istanbul",
        to_city: "Izmir",
        departure_time: new Date("2026-06-15T14:00:00"),
        arrival_time: new Date("2026-06-15T15:10:00"),
        price: 900,
        seats_total: 200,
        seats_available: 200
    },
    {
        flight_id: "TK104",
        from_city: "Ankara",
        to_city: "Trabzon",
        departure_time: new Date("2026-06-16T09:00:00"),
        arrival_time: new Date("2026-06-16T10:20:00"),
        price: 1400,
        seats_total: 120,
        seats_available: 120
    },
    {
        flight_id: "TK105",
        from_city: "Mugla",
        to_city: "Istanbul",
        departure_time: new Date("2026-06-16T10:00:00"),
        arrival_time: new Date("2026-06-16T11:15:00"),
        price: 1100,
        seats_total: 180,
        seats_available: 180
    }
];

const MONGO_URI = 'mongodb://localhost:27017/flyticket';

mongoose.connect(MONGO_URI).then(async () => {
    try {
        await Flight.deleteMany({});
        await Flight.insertMany(mockFlights);
    } catch (error) {
        console.error(error);
    } finally {
        mongoose.connection.close();
    }
}).catch(err => console.error(err));