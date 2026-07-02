# 🧠 Quizzie App

A full-stack Quiz Application built using the MERN stack that allows users to create, share, and attempt quizzes with authentication and analytics support.

---

## 🚀 Tech Stack

- Frontend: React.js
- Backend: Node.js, Express.js
- Database: MongoDB
- Authentication: JWT (JSON Web Tokens)
- API Testing: Postman
- Version Control: Git & GitHub

---

## ✨ Features

- 🔐 User Authentication (Register/Login with JWT)
- 📝 Create, Edit, Delete Quizzes
- 🔗 Shareable Quiz Links
- 📊 Quiz Analytics & Results Tracking
- ⏳ Timer-based Quiz Support
- 📱 Responsive UI

---

## 🏗️ Architecture

Frontend (React)
⬇
REST APIs (Express.js)
⬇
MongoDB Database

Authentication Flow:
- User logs in
- JWT token generated
- Token stored in frontend
- Protected routes verified using middleware

---

## 📂 Project Structure
quizzie-app/
│
├── client/ # React frontend
├── server/ # Express backend
├── models/ # MongoDB models
├── routes/ # API routes
├── middleware/ # Auth middleware
└── README.md
