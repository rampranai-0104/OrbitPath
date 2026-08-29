# OrbitPath AI Service

OrbitPath AI Service is a dedicated, independent FastAPI microservice that provides intelligent academic, milestone, and cohort guidance for both **Students** and **Program Coordinators** in the OrbitPath ecosystem.

---

## 📁 Directory Structure

```text
ai-service/
│
├── app/
│   ├── __init__.py
│   ├── main.py                     # FastAPI application entrypoint
│   │
│   ├── api/                        # API route handlers
│   │   ├── __init__.py
│   │   └── chat.py                 # Chat and health check endpoints
│   │
│   ├── schemas/                    # Pydantic data validation models
│   │   ├── __init__.py
│   │   └── chat_schema.py          # Request and response models
│   │
│   ├── services/                   # Business logic and external services
│   │   ├── __init__.py
│   │   ├── chat_service.py         # Conversation orchestration
│   │   ├── llm_service.py          # LLM API abstraction (Groq, Gemini, OpenAI)
│   │   └── prompt_service.py       # Prompt generation and context assembly
│   │
│   ├── prompts/                    # System and persona prompt templates
│   │   ├── __init__.py
│   │   ├── student_prompt.py       # Student advisor persona & guidelines
│   │   └── coordinator_prompt.py   # Coordinator analytics persona & guidelines
│   │
│   ├── tools/                      # LLM function calling and tool definitions
│   │   ├── __init__.py
│   │   ├── student_tools.py        # Student-facing tools (progress, tracks)
│   │   └── coordinator_tools.py    # Coordinator tools (analytics, cohorts)
│   │
│   └── utils/                      # Helper utilities
│       ├── __init__.py
│       └── logger.py               # Application logging configuration
│
├── tests/                          # Test suite
│   ├── __init__.py
│   └── test_chat.py                # Chat and health endpoint tests
│
├── requirements.txt                # Python dependencies
├── .env.example                    # Sample environment variables
├── .gitignore                      # Git ignore rules for Python
└── README.md                       # Documentation
```

---

## 🚀 Getting Started on Windows

### 1. Navigate to the Service Directory
```powershell
cd ai-service
```

### 2. Create a Python Virtual Environment
```powershell
python -m venv venv
```

### 3. Activate the Virtual Environment
- In **Command Prompt (cmd)**:
  ```cmd
  venv\Scripts\activate.bat
  ```
- In **PowerShell**:
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
  *(Note: If PowerShell script execution is restricted, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned` first)*

### 4. Install Dependencies
```powershell
pip install -r requirements.txt
```

### 5. Configure Environment Variables
Copy `.env.example` to `.env`:
```powershell
copy .env.example .env
```

### 6. Run the FastAPI Development Server
```powershell
uvicorn app.main:app --reload --port 8000
```

The service will be available at `http://127.0.0.1:8000`.
Interactive Swagger API documentation will be available at `http://127.0.0.1:8000/docs`.

---

## 📡 API Endpoints

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Service status | 200 OK |
| `GET` | `/api/chat/health` | AI Chatbot health check | 200 OK |
| `POST` | `/api/chat` | AI Chatbot interaction (Student & Coordinator) | 200 OK / 422 Unprocessable Entity |

---

### Request & Response Examples (`POST /api/chat`)

#### 🧑‍🎓 Student Request Example
**Request Body:**
```json
{
  "message": "How do I choose my next project milestone?",
  "user_id": "student_001",
  "role": "student"
}
```

**Response (200 OK):**
```json
{
  "response": "Hello! I am Orbit Guide. I am here to help you understand your academic progress, skills, career goals, and next steps.",
  "user_id": "student_001",
  "role": "student"
}
```

#### 👩‍🏫 Coordinator Request Example
**Request Body:**
```json
{
  "message": "Show me student engagement metrics for batch 2026",
  "user_id": "coord_101",
  "role": "coordinator"
}
```

**Response (200 OK):**
```json
{
  "response": "Hello! I am Orbit Guide. I can help you understand student progress, identify students who may need support, and suggest follow-up actions.",
  "user_id": "coord_101",
  "role": "coordinator"
}
```

---

## 🔮 Future Roadmap

- **LLM Integration**: Connect with providers (Groq, Gemini, OpenAI).
- **Tool Calling**: Enable student progress queries and coordinator analytics.
- **Node.js Integration**: Secure API communication with the main OrbitPath Node.js backend.
