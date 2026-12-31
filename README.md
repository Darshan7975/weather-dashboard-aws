# 🌦️ Weather Dashboard Using React and AWS

## 📌 Project Overview

The Weather Dashboard is a web application that allows users to check current weather conditions and forecasts for different cities.

It is developed using React and Node.js and deployed using Amazon Web Services (AWS).

## 🚀 Features

- Search weather information by city name.
- Get weather information using current location.
- View 7-day weather forecasts.
- Switch between Celsius (°C) and Fahrenheit (°F).
- View recent searched locations.
- Automatic weather updates every 10 minutes.
- City suggestions while typing.

## 🛠️ Technologies Used

**Frontend:**
- React.js
- JavaScript
- HTML
- CSS
- Vite

**Backend:**
- Node.js
- AWS Lambda
- Amazon API Gateway

**AWS Services:**
- Amazon S3
- Amazon CloudFront
- AWS SAM
- AWS CloudFormation

**Weather API:**
- Open-Meteo API

## 🏗️ Project Architecture

```text
          User
            |
            v
      CloudFront
            |
       +----+-----+
       |          |
       v          v
   Amazon S3   API Gateway
   (Frontend)      |
                   v
               AWS Lambda
                   |
                   v
              Open-Meteo
               Weather API
```

## 📂 Project Structure

```text
weather-dashboard-aws/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── styles.css
│   ├── package.json
│   └── index.html
│
├── backend/
│   ├── src/
│   ├── test/
│   ├── local-server.js
│   └── package.json
│
├── template.yaml
├── deploy.sh
├── .gitignore
└── README.md
```

## 💻 Run the Project Locally

**Prerequisites:**
- Node.js 22 or later
- npm
- Git

**Step 1: Clone the repository**

```bash
git clone https://github.com/Darshan7975/weather-dashboard-aws.git
```

**Step 2: Navigate to the project**

```bash
cd weather-dashboard-aws
```

**Step 3: Start the backend**

```bash
cd backend
npm test
npm start
```

**Step 4: Start the frontend**

Open another Git Bash terminal:

```bash
cd weather-dashboard-aws/frontend
npm install
npm run dev
```

**Step 5: Open in browser**

```text
http://localhost:5173
```

## ☁️ AWS Deployment

This project uses AWS SAM to deploy the backend and infrastructure.

AWS services used:

1. AWS Lambda – Runs backend functions.
2. API Gateway – Provides API endpoints.
3. Amazon S3 – Stores frontend files.
4. Amazon CloudFront – Delivers the website securely.
5. AWS CloudFormation – Manages infrastructure.

To deploy:

```bash
./deploy.sh
```

## 🧪 Testing

Run backend tests using:

```bash
cd backend
npm test
```

## 🎯 Project Objective

The main objective of this project is to develop a responsive weather dashboard and understand how to deploy a full-stack web application using AWS cloud services.

## 👨‍💻 Author

**Darshan S R**

GitHub: https://github.com/Darshan7975

---

⭐ If you like this project, please give it a star on GitHub!
