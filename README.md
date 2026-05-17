# SkinLens

SkinLens is an AI-powered skin risk analysis web application that allows users to upload or capture an image of a skin area and receive an AI-generated preliminary risk assessment.

The project is completely frontend-based and uses the Google Gemini 2.5 model for image analysis. Users can either upload an image from their device or use their webcam to capture a live image directly from the browser.

> ⚠️ Disclaimer: SkinLens is a prototype project created for educational and demonstration purposes only. It is not a medical diagnosis tool and should not replace professional healthcare consultation.

---

# Features

- AI-powered skin image analysis
- Upload image from device
- Live webcam image capture
- Drag and drop image upload support
- AI-generated risk assessment
- Confidence score generation
- Recommendation generation
- Responsive healthcare-themed UI
- Smooth animations and transitions
- Frontend-only architecture
- Real-time Gemini API integration

---

# Tech Stack

## Frontend
- HTML
- CSS
- JavaScript

## AI Integration
- Google Gemini 2.5 API

## Deployment
- Vercel

## Version Control
- Git
- GitHub

---

# Project Structure

```bash
SkinLens/
│
├── index.html
├── scan.html
├── result.html
├── style.css
├── app.js
│
├── images/
│   ├── skinlens-logo.png
│   └── favicon.png
│
└── README.md
```

---

# Website Flow

```text
Landing Page
      ↓
Get Started
      ↓
Scan Page
      ↓
Upload or Capture Image
      ↓
Gemini AI Analysis
      ↓
Result Dashboard
```

---

# How It Works

1. User uploads or captures a skin image.
2. JavaScript converts the image into Base64 format.
3. The image is sent to the Google Gemini 2.5 API.
4. Gemini analyzes visible skin abnormalities.
5. AI-generated response is processed.
6. Risk level, confidence score, and recommendation are displayed.

---

# Key Functionalities

## Upload Image
Users can:
- Click to browse images
- Drag and drop image files

## Live Camera Integration
Users can:
- Open webcam directly from browser
- Capture image in real-time
- Analyze captured image instantly

## AI Analysis
The Gemini API generates:
- Risk level
- Confidence percentage
- Preliminary recommendation

---

# UI Features

- Smooth fade-in animations
- Responsive design
- Healthcare-inspired color palette
- Interactive upload area
- Dynamic image preview
- Animated transitions
- Clean and minimal dashboard layout

---

# API Used

## Google Gemini 2.5 API

The project uses the Gemini 2.5 model for image analysis and AI-generated risk assessment.

---

# Future Improvements

Potential future features:

- User authentication
- Scan history
- Cloud database storage
- PDF medical report generation
- Dark mode
- Multi-language support
- Enhanced AI model accuracy
- Doctor recommendation system

---

# Learning Outcomes

This project helped in learning:

- Frontend development
- API integration
- Gemini API usage
- Webcam handling in JavaScript
- Drag and drop functionality
- DOM manipulation
- Responsive UI design
- Real-time AI interaction

---

# Author

Developed by Arnav Dubey

---

# License

This project is created for educational and portfolio purposes.
