# ✈️ FlyTicket - Flight Booking System

This project is developed as the Final Assignment for the CENG-3502 Dynamic Web Programming course. FlyTicket is a full-stack web application designed for an airline company, allowing users to search flights, book tickets, and providing administrators with a dashboard to manage flight schedules.

## 👨‍💻 Developer
**Aydın Hacımahmutoğlu**

## 🛠️ Technologies Used
* **Frontend:** Plain HTML5, CSS3, Vanilla JavaScript, Bootstrap 5
* **Backend:** Node.js, Express.js, CORS, bcrypt (for secure password hashing)
* **Database:** MongoDB, Mongoose (ODM)

## 🚀 How to Run the Project

### Prerequisites
* **Node.js** installed on your system.
* **MongoDB** installed and running locally on the default port `27017`.

### Step 1: Backend Setup
1. Open a terminal and navigate to the `flyticket-backend` directory.
2. Install the necessary dependencies:
   ```bash
   npm install
Initialize the database with mock flights and strict 81-city rules by running the seed file (run this only once):

Bash
node seed.js
Start the backend server:

Bash
node server.js
The backend server will start running on http://localhost:3000.

Step 2: Frontend Setup
Ensure the backend server is actively running in the terminal.

Open the flyticket-frontend/index.html file directly in any modern web browser.

The application is now ready to use.

🔐 Admin Login Credentials
When the backend server runs for the first time, a default administrator account is automatically generated.

To access the Admin Dashboard, navigate to flyticket-frontend/admin/login.html and use the following credentials:

Username: admin

Password: admin123

✨ Core Features
Complete implementation of 81 cities of Türkiye for origin and destination selections.

Strict backend validations preventing flights from departing or arriving at the same city at the exact same hour.

Automated E-Ticket generation upon successful booking.

Comprehensive admin dashboard for full CRUD operations on flights and viewing all ticket bookings.