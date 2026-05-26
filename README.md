# AI-Powered Task Management Portal

A full-stack, secure task management application built to enhance productivity through intelligent automation. This project features user authentication, dynamic task management, and an integrated AI assistant for task description and prioritization.

## 🚀 Features
- **AI Automation:** Uses Google Gemini API to automatically generate task descriptions and set priorities based on a task title.
- **Secure Authentication:** JWT-based user authentication and session management.
- **Interactive UI:** Responsive dashboard built with React and Tailwind CSS.
- **Task Management:** Full CRUD (Create, Read, Update, Delete) functionality with persistent data storage using PostgreSQL.

## 🛠 Tech Stack
- **Backend:** Java, Spring Boot, Spring Security, JWT, PostgreSQL, Maven.
- **Frontend:** React.js, Vite, Tailwind CSS, Lucide React.
- **AI Integration:** Google Gemini 2.0 API.

## ⚙️ How to Run

### Prerequisites
- Java 17+
- Node.js & npm
- PostgreSQL Database
- Google Gemini API Key (get one from [Google AI Studio](https://aistudio.google.com/))

### 1. Backend Setup
1. Navigate to the `/Backend` directory.
2. Configure your `application.properties` with your database and API credentials.
3. Run the application:
   ```bash
   ./mvnw clean spring-boot:run
