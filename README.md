![PennyWise Banner](1a8a6901-5b0e-47f3-94ad-fa9425e3c1c6.png)
# PennyWise – Personal Finance Dashboard

PennyWise is a personal finance management web application designed to help users track income, manage expenses, set monthly budgets, and monitor their financial activities through interactive charts.

## Features

- **Dashboard:** View income, expenses, and balance.
- **Transaction Management:** Add, edit, delete, and manage transactions.
- **Monthly Budget:** Set and monitor category-wise budgets.
- **Expense Analytics:** Visualize financial activities through interactive charts.
- **Category Management:** Organize transactions by category.
- **Responsive Design:** Access the application on desktop and mobile devices.

## Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- Axios
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB Atlas

**Deployment**
- Vercel – Frontend
- Render – Backend

## Live Demo

https://penny-wise-flax-mu.vercel.app/

## GitHub Repository

https://github.com/DeviPriya-04/PennyWise

## Project Structure

```text
PennyWise/
├── backend/
│   ├── config/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── services/
│       ├── App.jsx
│       └── App.css
│
└── .gitignore
```

## Installation and Setup

1. Clone the repository.

```bash
git clone https://github.com/DeviPriya-04/PennyWise.git
```

2. Install backend dependencies.

```bash
cd PennyWise/backend
npm install
```

3. Configure environment variables in `backend/.env`.

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

4. Start the backend.

```bash
npm run dev
```

5. Install frontend dependencies.

```bash
cd ../frontend
npm install
```

6. Start the frontend.

```bash
npm run dev
```

## Learning Outcomes

- Developed a full-stack web application.
- Implemented REST API integration.
- Connected a React frontend with a Node.js backend.
- Worked with MongoDB for data storage.
- Implemented CRUD operations.
- Created interactive financial visualizations.
- Deployed a full-stack application.

## Author

Devi Priya Mundlamuri

Computer Science and Engineering (AI & ML)
