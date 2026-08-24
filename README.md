# Meeting Intelligence — AI Meeting Summarizer

An AI-powered web application that converts meeting recordings into structured, actionable meeting intelligence.

<img width="1365" height="683" alt="image" src="https://github.com/user-attachments/assets/596c5ae8-f676-4782-b7cb-8aabe02dfbbe" />

Upload a meeting recording and the application automatically:

* Transcribes the audio using **Groq Whisper**
* Generates an AI-powered meeting summary using **Google Gemini**
* Extracts key decisions
* Identifies action items and tasks
* Displays the complete transcript
* Preserves previously processed meetings in a local Meeting History
* Allows users to review saved transcripts, summaries, decisions, action items, and original recordings

---

## Features

### 🎙️ Audio Meeting Upload

<img width="1363" height="674" alt="image" src="https://github.com/user-attachments/assets/81ef7fea-c364-4454-810e-a4821eda3b25" />

Upload meeting recordings directly through the dashboard.

Supported browser audio formats include:

* MP3
* WAV
* M4A
* OGG
* Other browser-supported audio formats

The frontend sends the selected recording to the FastAPI backend for processing.

### 📝 Automatic Transcription

<img width="1365" height="679" alt="image" src="https://github.com/user-attachments/assets/c7fb82c6-1efd-4b36-b453-cf83835f77c5" />

The backend uses **Groq's Whisper Large V3 Turbo** model to convert the meeting recording into text.

The transcription service sends the uploaded audio to the Groq transcription API and returns the generated transcript to the application.

### 🤖 AI Meeting Summarization

<img width="1365" height="678" alt="image" src="https://github.com/user-attachments/assets/9a1f14ef-55cf-45ff-98eb-49dcd64263df" />

The generated transcript is passed to **Google Gemini** for meeting analysis.

The summarization workflow extracts:

* Meeting Summary
* Key Decisions
* Action Items / Tasks

The application is designed to present the generated information in separate sections rather than requiring the user to manually interpret the complete transcript.

### 📌 Key Decisions

Important decisions identified from the meeting are displayed separately so users can quickly understand what was agreed upon.

### ✅ Action Items

Tasks identified from the meeting are presented as actionable items.

The interface supports displaying information such as:

| Task         | Owner           | Deadline |
| ------------ | --------------- | -------- |
| Example task | Assigned person | Due date |

When an owner or deadline is not available from the meeting, the application does not fabricate the information.

### 📖 Complete Transcript

The complete generated transcript can be viewed from the results interface.

The transcript can be expanded or collapsed to keep the dashboard clean and easy to navigate.

### 🗂️ Meeting History

<img width="1365" height="634" alt="image" src="https://github.com/user-attachments/assets/23d4c0c1-961e-4aa8-9cab-371a8f4ad724" />

Previously processed meetings can be accessed through the **Meeting History** section.

For each saved meeting, the application can preserve:

* Meeting recording name
* Processing date
* Transcript
* Meeting summary
* Key decisions
* Action items
* Original audio recording

The history interface provides a list of saved meetings and a detailed view for the selected meeting.

### 🔊 Original Audio Playback

Previously processed recordings can be played directly from the Meeting History interface.

Where browser storage permits, the original audio can also be downloaded.

### 💾 Local Browser Storage

Meeting history is stored locally in the user's browser using **IndexedDB**.

This means saved meeting history is associated with the browser/device being used rather than a centralized application database.

Large audio files may exceed browser storage limits; in that situation, the meeting report can still be retained without the audio file.

### 📊 Dashboard Interface

The frontend uses a professional dark-themed dashboard design with:

* Dashboard navigation
* Meeting History navigation
* Processing status
* Meeting count
* Latest activity information
* Audio upload workspace
* Structured result cards
* Error handling and notifications
* Responsive layout

---

## System Architecture

```text
                    ┌──────────────────────┐
                    │      User            │
                    │  Meeting Recording   │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │   Frontend           │
                    │ HTML / CSS / JS      │
                    └──────────┬───────────┘
                               │
                       POST /summarize
                               │
                               ▼
                    ┌──────────────────────┐
                    │    FastAPI Backend   │
                    │     Python           │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │ Audio Processing     │
                    │ Groq Whisper         │
                    └──────────┬───────────┘
                               │
                         Transcript
                               │
                               ▼
                    ┌──────────────────────┐
                    │ Google Gemini        │
                    │ AI Summarization     │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │ Structured Meeting   │
                    │ Intelligence         │
                    │                      │
                    │ • Summary            │
                    │ • Decisions          │
                    │ • Action Items       │
                    │ • Transcript         │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │ Frontend Dashboard   │
                    │                      │
                    │ Results + History    │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │ Browser IndexedDB    │
                    │ Local Meeting History│
                    └──────────────────────┘
```

---

## Technology Stack

### Frontend

* HTML5
* CSS3
* Vanilla JavaScript
* IndexedDB
* Browser Audio API

### Backend

* Python
* FastAPI
* Uvicorn
* Python Multipart
* Python Dotenv

### AI Services

* **Groq API**
* **Whisper Large V3 Turbo** — speech-to-text
* **Google Gemini API**
* **Gemini 3.6 Flash** — meeting analysis and summarization

### Development Tools

* Git
* GitHub
* Visual Studio Code
* Python Virtual Environment

---

## Project Structure

```text
meeting-summarizer/
│
├── backend/
│   ├── main.py
│   ├── transcription.py
│   └── summarization.py
│
├── frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── requirements.txt
├── .gitignore
├── README.md
└── .env
```

> `.env` is intentionally excluded from version control and must never be committed to GitHub.

---

## How the Application Works

### 1. Upload

The user selects or drops a meeting recording into the dashboard.

### 2. Send to Backend

The frontend sends the recording as a multipart form-data request to:

```text
POST /summarize
```

### 3. Transcription

FastAPI receives the audio file and passes it to the transcription module.

Groq's Whisper model converts the audio into a text transcript.

### 4. AI Analysis

The transcript is passed to the Gemini model with instructions to identify the important meeting information.

### 5. Results

The backend returns the generated transcript and meeting analysis to the frontend.

### 6. Display

The dashboard displays the:

* Summary
* Key Decisions
* Action Items
* Transcript

### 7. Save to History

The frontend creates a meeting record and stores it locally in IndexedDB.

The saved record contains meeting metadata, transcript, generated analysis, and the original audio when browser storage allows it.

---

## API

### Health Check

```http
GET /
```

Returns:

```json
{
  "message": "Meeting Summarizer API is running"
}
```

### Summarize Meeting

```http
POST /summarize
```

Request:

```text
Content-Type: multipart/form-data
```

Form field:

```text
file=<meeting-audio-file>
```

The endpoint processes the recording and returns the transcript and generated meeting intelligence.

---

## Environment Variables

Create a `.env` file in the project root.

```env
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
```

**Never commit `.env` to GitHub.**

The project `.gitignore` already excludes `.env`, virtual environments, Python cache files, and uploaded files.

---

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/zaid1721/meeting-summarizer.git
cd meeting-summarizer
```

### 2. Create a Virtual Environment

From the project directory:

```powershell
python -m venv venv
```

### 3. Activate the Virtual Environment

#### Windows PowerShell

```powershell
.\venv\Scripts\Activate.ps1
```

#### Windows Command Prompt

```cmd
venv\Scripts\activate
```

#### macOS / Linux

```bash
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure API Keys

Create `.env` and add:

```env
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
```

---

## Running the Backend

Open PowerShell and navigate to the backend:

```powershell
cd backend
```

Activate the virtual environment if it is not already active:

```powershell
..\venv\Scripts\Activate.ps1
```

Start the FastAPI server:

```powershell
uvicorn main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

The API documentation provided by FastAPI is available at:

```text
http://127.0.0.1:8000/docs
```

---

## Running the Frontend

The frontend is a static HTML/CSS/JavaScript application.

From the frontend directory:

```powershell
cd frontend
```

You can serve it using Python:

```powershell
python -m http.server 5500
```

Then open:

```text
http://127.0.0.1:5500
```

Make sure the backend is running before processing a meeting.

---

## Processing Flow

```text
Meeting Audio
     │
     ▼
Frontend Upload
     │
     ▼
FastAPI /summarize
     │
     ▼
Groq Whisper
     │
     ▼
Transcript
     │
     ▼
Google Gemini
     │
     ├──► Summary
     ├──► Key Decisions
     └──► Action Items
     │
     ▼
Frontend Results
     │
     ▼
IndexedDB
     │
     ▼
Meeting History
```

---

## Error Handling

The application handles common failures such as:

* No audio file selected
* Backend unavailable
* Failed audio upload
* Transcription failure
* AI summarization failure
* Empty or incomplete responses
* Browser storage limitations

The frontend provides user-facing error messages instead of exposing raw backend failures.

---

## Security Notes

* API keys are stored in `.env`.
* `.env` is excluded through `.gitignore`.
* API keys must never be hard-coded into frontend JavaScript.
* The frontend communicates with the backend rather than directly exposing AI API credentials.
* Meeting history is stored locally in the browser rather than uploaded to a project database.

For production deployment, additional security controls such as authentication, restricted CORS configuration, file validation, upload-size limits, HTTPS, and server-side persistent storage should be added.

---

## Current Limitations

* The application currently processes one uploaded meeting at a time.
* Transcription and summarization depend on external AI APIs.
* Processing time depends on recording length and API response time.
* Meeting History is stored locally in the browser.
* Clearing browser storage can remove locally saved meeting history.
* Large audio files may exceed IndexedDB/browser storage limits.
* The frontend processing indicator represents the processing stage rather than providing a real-time percentage for transcription and summarization.

---

## Future Enhancements

Potential improvements include:

* User authentication
* Cloud-based meeting history
* PostgreSQL or MongoDB persistence
* Speaker identification and diarization
* Timestamped transcripts
* Search across previous meetings
* Meeting tags and categories
* Export summaries to PDF/Markdown
* Calendar integration
* Email or Slack notifications for action items
* Real-time transcription
* Multi-language transcription and summarization
* Role-based access control
* Production deployment with HTTPS
* Background processing using Celery or a task queue

---

## Privacy

Meeting recordings and transcripts may contain sensitive information.

The current application stores meeting history locally in the browser and sends audio/transcript data to the configured external AI services for processing.

Do not upload confidential or sensitive recordings unless you are authorized to use those services for the relevant data.

---


## Author

**Zaid**

GitHub: [@zaid1721](https://github.com/zaid1721)

Repository: [meeting-summarizer](https://github.com/zaid1721/meeting-summarizer)
