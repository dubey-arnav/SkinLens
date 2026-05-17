// SkinLens beginner-friendly JavaScript
// This file handles image upload, preview, Gemini AI analysis, storage, and results.

// IMPORTANT:
// This is a frontend-only student project example.
// In a real production app, API keys should be kept on a backend server.
// Clearly marked placeholder API key for this project:
const GEMINI_API_KEY = "AIzaSyDFXQS7FOuikMWGR6ppex3HyWmdpEeEX0U";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyDFXQS7FOuikMWGR6ppex3HyWmdpEeEX0U";

// Get elements from scan.html if they exist on the current page.
const imageUpload = document.getElementById("imageUpload");
const uploadCard = document.getElementById("uploadCard");
const cameraBtn = document.getElementById("cameraBtn");
const cameraContainer = document.getElementById("cameraContainer");
const cameraVideo = document.getElementById("cameraVideo");
const captureBtn = document.getElementById("captureBtn");
const cameraCanvas = document.getElementById("cameraCanvas");
const imagePreview = document.getElementById("imagePreview");
const previewImage = document.getElementById("previewImage");
const analyzeBtn = document.getElementById("analyzeBtn");
const loadingSpinner = document.getElementById("loadingSpinner");

// This variable stores the live webcam stream after permission is granted.
let cameraStream = null;

// Get elements from result.html if they exist on the current page.
const resultImage = document.getElementById("resultImage");
const riskLevel = document.getElementById("riskLevel");
const confidenceScore = document.getElementById("confidenceScore");
const recommendationText = document.getElementById("recommendationText");
const severityBar = document.getElementById("severityBar");

// Add professional fade-in animations when page sections enter the viewport.
function setupScrollAnimations() {
  const animatedElements = document.querySelectorAll(
    "main section, .feature-card, .result-card, .result-disclaimer"
  );

  if (!animatedElements.length) {
    return;
  }

  // Add reusable CSS animation classes with small staggered delays.
  animatedElements.forEach(function (element, index) {
    element.classList.add("fade-in-section");

    if (index % 3 === 1) {
      element.classList.add("fade-in-delay-1");
    }

    if (index % 3 === 2) {
      element.classList.add("fade-in-delay-2");
    }
  });

  // If the browser does not support Intersection Observer, show everything.
  if (!("IntersectionObserver" in window)) {
    animatedElements.forEach(function (element) {
      element.classList.add("is-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
    }
  );

  animatedElements.forEach(function (element) {
    observer.observe(element);
  });
}

// This function reads the selected image file and saves it in localStorage.
function handleImageSelection(inputElement) {
  const selectedFile = inputElement.files[0];

  if (!selectedFile) {
    return;
  }

  handleImageFile(selectedFile);
}

// This function reads one image file and converts it to a Base64 data URL.
function handleImageFile(selectedFile) {
  if (!selectedFile.type.startsWith("image/")) {
    alert("Please upload an image file.");
    return;
  }

  const reader = new FileReader();

  // FileReader runs this function after the image has been loaded.
  reader.onload = function () {
    const imageData = reader.result;

    // Save the uploaded image for preview and later Gemini analysis.
    saveImageData(imageData, selectedFile.type);
  };

  // Convert the image file into a Base64 data URL.
  reader.readAsDataURL(selectedFile);
}

// This helper stores a finished image data URL for preview and Gemini analysis.
function saveImageData(imageData, mimeType) {
  if (imagePreview) {
    imagePreview.classList.remove("image-preview--hidden");
    imagePreview.classList.add("image-preview--visible");
  }

  // Show the image on scan.html.
  if (previewImage) {
    previewImage.src = imageData;
    previewImage.alt = "Selected skin image preview";
  }

  // Store the full image data URL so result.html can display it later.
  localStorage.setItem("skinLensUploadedImage", imageData);

  // Store the image type so Gemini knows whether it is PNG, JPEG, etc.
  localStorage.setItem("skinLensImageMimeType", mimeType);

  // Remove any previous AI result when the user chooses or captures a new image.
  localStorage.removeItem("skinLensAiResult");
  localStorage.removeItem("skinLensRiskLevel");
  localStorage.removeItem("skinLensConfidencePercentage");
  localStorage.removeItem("skinLensRecommendation");
}

// This helper removes the beginning of a data URL.
// Example: "data:image/jpeg;base64,ABC123" becomes "ABC123".
function getBase64FromDataUrl(dataUrl) {
  return dataUrl.split(",")[1];
}

// This helper gets the image MIME type from the saved data URL.
// Example: "data:image/png;base64,ABC123" becomes "image/png".
function getMimeTypeFromDataUrl(dataUrl) {
  const firstPart = dataUrl.split(",")[0];
  const mimeType = firstPart.split(":")[1].split(";")[0];

  return mimeType || "image/jpeg";
}

// Ask the browser for webcam access and show the live video in the page.
async function openCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert("Your browser does not support webcam access.");
    return;
  }

  try {
    console.log("Requesting webcam permission...");

    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });

    if (cameraContainer) {
      cameraContainer.hidden = false;
    }

    if (cameraVideo) {
      cameraVideo.srcObject = cameraStream;
    }

    console.log("Webcam opened successfully.");
  } catch (error) {
    console.error("Webcam permission or access error:", error);
    alert("Camera access was denied or is not available on this device.");
  }
}

// Capture the current webcam frame and save it like an uploaded image.
function capturePhotoFromCamera() {
  if (!cameraVideo || !cameraCanvas) {
    return;
  }

  if (!cameraVideo.videoWidth || !cameraVideo.videoHeight) {
    alert("Camera is still loading. Please try again in a moment.");
    return;
  }

  const canvasContext = cameraCanvas.getContext("2d");

  // Match the canvas size to the live video size before drawing.
  cameraCanvas.width = cameraVideo.videoWidth;
  cameraCanvas.height = cameraVideo.videoHeight;

  // Draw the current video frame onto the hidden canvas.
  canvasContext.drawImage(
    cameraVideo,
    0,
    0,
    cameraCanvas.width,
    cameraCanvas.height
  );

  // Convert the canvas frame into a JPEG image data URL.
  const capturedImage = cameraCanvas.toDataURL("image/jpeg", 0.9);

  // Store the captured image so Gemini can analyze it later.
  saveImageData(capturedImage, "image/jpeg");
  console.log("Photo captured from live webcam.");
}

// This helper safely finds JSON inside Gemini's text response.
// Gemini may sometimes return extra text, so we look for the first JSON object.
function parseGeminiJsonResponse(responseText) {
  const jsonStart = responseText.indexOf("{");
  const jsonEnd = responseText.lastIndexOf("}") + 1;

  if (jsonStart === -1 || jsonEnd === 0) {
    throw new Error("Gemini response did not include JSON.");
  }

  const jsonText = responseText.slice(jsonStart, jsonEnd);
  const parsedResult = JSON.parse(jsonText);

  if (
    !parsedResult.riskLevel ||
    parsedResult.confidencePercentage === undefined ||
    !parsedResult.recommendation
  ) {
    throw new Error("Gemini response JSON is missing required fields.");
  }

  return parsedResult;
}

// Send the uploaded image to Gemini Vision API and return a simple result object.
async function analyzeImageWithGemini() {
  const savedImage = localStorage.getItem("skinLensUploadedImage");

  if (!savedImage) {
    console.error("No image found in localStorage.");
    throw new Error("No image was uploaded.");
  }

  const base64Image = getBase64FromDataUrl(savedImage);
  const savedMimeType =
    localStorage.getItem("skinLensImageMimeType") ||
    getMimeTypeFromDataUrl(savedImage);

  if (!base64Image) {
    console.error("Could not extract Base64 image data from uploaded image.");
    throw new Error("Uploaded image could not be converted to Base64.");
  }

  console.log("Preparing Gemini Vision request...");
  console.log("Image MIME type:", savedMimeType);
  console.log("Base64 image length:", base64Image.length);

  const promptText =
    "You are helping with a student healthcare AI project called SkinLens. " +
    "Analyze visible skin abnormalities in this image only for preliminary educational risk awareness. " +
    "Do not provide a medical diagnosis. Return only valid JSON with these exact keys: " +
    "riskLevel, confidencePercentage, recommendation. " +
    "Use a riskLevel such as Low, Medium, High, or Review Needed. " +
    "Use confidencePercentage as a number from 0 to 100. " +
    "Keep recommendation short and advise consulting a dermatologist for concerns. " +
    "Do not include markdown, code fences, or extra explanation outside the JSON.";

  const requestBody = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: promptText,
          },
          {
            inline_data: {
              mime_type: savedMimeType,
              data: base64Image,
            },
          },
        ],
      },
    ],
  };

  console.log("Sending request to Gemini API:", GEMINI_API_URL);
  console.log("Request body includes text prompt and inline Base64 image data.");

  const response = await fetch(GEMINI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();

    console.error("Gemini API request failed.");
    console.error("Status:", response.status);
    console.error("Status text:", response.statusText);
    console.error("API error details:", errorText);

    throw new Error(
      "Gemini API request failed. Check the browser console for details."
    );
  }

  const data = await response.json();
  console.log("Gemini API response:", data);

  const responseText = data.candidates?.[0]?.content?.parts
    ?.map(function (part) {
      return part.text || "";
    })
    .join("");

  if (!responseText) {
    console.error("Gemini response did not contain text:", data);
    throw new Error("Gemini returned an empty or invalid response.");
  }

  console.log("Gemini response text:", responseText);

  return parseGeminiJsonResponse(responseText);
}

// Save the AI result so result.html can read it.
function saveAiResult(aiResult) {
  localStorage.setItem("skinLensRiskLevel", aiResult.riskLevel);
  localStorage.setItem(
    "skinLensConfidencePercentage",
    aiResult.confidencePercentage
  );
  localStorage.setItem("skinLensRecommendation", aiResult.recommendation);
  localStorage.setItem("skinLensAiResult", JSON.stringify(aiResult));
}

// Show the AI result on result.html using DOM manipulation.
function displayAiResult() {
  const savedRiskLevel = localStorage.getItem("skinLensRiskLevel");
  const savedConfidence = localStorage.getItem("skinLensConfidencePercentage");
  const savedRecommendation = localStorage.getItem("skinLensRecommendation");

  if (!savedRiskLevel || !savedConfidence || !savedRecommendation) {
    return;
  }

  const confidenceValue = Number(savedConfidence) || 0;

  if (riskLevel) {
    riskLevel.textContent = savedRiskLevel;
  }

  if (confidenceScore) {
    confidenceScore.textContent = confidenceValue + "%";
  }

  if (recommendationText) {
    recommendationText.textContent = savedRecommendation;
  }

  if (severityBar) {
    severityBar.value = confidenceValue;
    severityBar.textContent = confidenceValue + "%";
  }
}

// Detect a normal image upload from the file input.
if (imageUpload) {
  imageUpload.addEventListener("change", function () {
    handleImageSelection(imageUpload);
  });
}

// Add real drag-and-drop support to the custom upload card.
if (uploadCard) {
  // Prevent the browser from opening the image file in a new tab.
  uploadCard.addEventListener("dragover", function (event) {
    event.preventDefault();
    uploadCard.classList.add("is-drag-over");
  });

  // Remove the highlighted style when the dragged file leaves the card.
  uploadCard.addEventListener("dragleave", function () {
    uploadCard.classList.remove("is-drag-over");
  });

  // Read the dropped image and send it through the same preview/storage flow.
  uploadCard.addEventListener("drop", function (event) {
    event.preventDefault();
    uploadCard.classList.remove("is-drag-over");

    const droppedFile = event.dataTransfer.files[0];

    if (droppedFile) {
      handleImageFile(droppedFile);
    }
  });
}

// Open the live webcam when the visible camera button is clicked.
if (cameraBtn) {
  cameraBtn.addEventListener("click", function () {
    openCamera();
  });
}

// Capture the current camera frame when the Capture Photo button is clicked.
if (captureBtn) {
  captureBtn.addEventListener("click", function () {
    capturePhotoFromCamera();
  });
}

// Analyze the image first, then redirect to the result page.
if (analyzeBtn) {
  analyzeBtn.addEventListener("click", async function (event) {
    event.preventDefault();

    try {
      if (loadingSpinner) {
        loadingSpinner.hidden = false;
      }

      const aiResult = await analyzeImageWithGemini();
      saveAiResult(aiResult);
      window.location.href = "result.html";
    } catch (error) {
      // If something goes wrong, keep the user on scan.html and explain the issue.
      alert(error.message);

      if (loadingSpinner) {
        loadingSpinner.hidden = true;
      }
    }
  });
}

// Display the saved uploaded image on result.html.
if (resultImage) {
  const savedImage = localStorage.getItem("skinLensUploadedImage");

  if (savedImage) {
    resultImage.src = savedImage;
    resultImage.alt = "Uploaded skin image result preview";
  }
}

// Display the saved AI result on result.html.
displayAiResult();

// Start the fade-in animations on every page that loads app.js.
setupScrollAnimations();
