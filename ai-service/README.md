# OrbitPath AI Service

OrbitPath AI Service is a dedicated, independent FastAPI microservice powered by **Groq**, equipped with **Conversation Memory**, **Strict Anti-Hallucination Rules**, and **Optional Trusted Backend Context** to provide educational and career guidance for **Students** and **Program Coordinators**.

---

## 📁 Directory Structure

```text
ai-service/
│
├── app/
│   ├── __init__.py
│   ├── main.py                     # FastAPI application entrypoint & startup diagnostics
│   │
│   ├── api/                        # API route handlers
│   │   ├── __init__.py
│   │   └── chat.py                 # Chat, health check, and memory management endpoints
│   │
│   ├── schemas/                    # Pydantic data validation models
│   │   ├── __init__.py
│   │   └── chat_schema.py          # Request & response models (ChatRequest with optional context)
│   │
│   ├── services/                   # Core business logic & integrations
│   │   ├── __init__.py
│   │   ├── chat_service.py         # Conversation orchestration & anti-hallucination prompt
│   │   ├── context_service.py      # Trusted backend context serializer & validator
│   │   ├── llm_service.py          # Groq LLM API integration & multi-turn message handling
│   │   ├── memory_service.py       # In-memory user conversation history & limits
│   │   └── prompt_service.py       # (Planned) Dynamic prompt assembly
│   │
│   ├── prompts/                    # System & persona prompt templates
│   │   ├── __init__.py
│   │   ├── student_prompt.py       # (Planned) Student advisor persona
│   │   └── coordinator_prompt.py   # (Planned) Coordinator analytics persona
│   │
│   ├── tools/                      # LLM function calling & tool definitions
│   │   ├── __init__.py
│   │   ├── student_tools.py        # (Planned) Student-facing tools
│   │   └── coordinator_tools.py    # (Planned) Coordinator tools
│   │
│   └── utils/                      # Helper utilities
│       ├── __init__.py
│       └── logger.py               # Application logging configuration
│
├── tests/                          # Test suite with mocked LLM calls
│   ├── __init__.py
│   ├── test_chat.py                # Automated tests for chat, anti-hallucination & memory
│   ├── test_context.py             # Unit tests for trusted context formatting
│   └── test_memory.py              # Unit tests for conversation memory isolation & truncation
│
├── requirements.txt                # Python dependencies (fastapi, groq, pytest, etc.)
├── .env.example                    # Sample environment variables
├── .env                            # Local environment variables (API keys - gitignored)
├── .gitignore                      # Git ignore rules for Python
└── README.md                       # Documentation
```

---

## 🛡️ Trusted Context and Hallucination Prevention

The Orbit Guide assistant is constrained by **strict anti-hallucination truthfulness rules**:

1. **No Data Fabrication:** The AI **never** assumes or invents student names, grades, percentages, skill levels, completed courses, badges, projects, meetings, appointments, coordinators, or risk levels.
2. **Explicit Data Grounding:** Personalization is only applied if information was explicitly provided through:
   - The user's current message
   - Prior conversation history
   - The optional `context` dictionary passed by the trusted backend
3. **Graceful Handling of Missing Data:** When information is unavailable, the AI clearly states it does not have access to that data and provides general, actionable guidance while inviting the user to share details.
4. **Coordinator Guardrails:** For coordinator queries, the AI will not fabricate at-risk students or meetings unless actual records are provided in the trusted context.

---

## 🏛️ Chat Architecture & Payload Flow

```text
POST /api/chat
        ↓
Validate Request (ChatRequest)
        ↓
Retrieve Conversation History (app/services/memory_service.py)
        ↓
Format Optional Trusted Context (app/services/context_service.py)
        ↓
Assemble LLM Messages:
  [
    {"role": "system", "content": "Orbit Guide Anti-Hallucination Instructions..."},
    {"role": "system", "content": "CURRENT USER ROLE: student | coordinator"},
    {"role": "system", "content": "Trusted Backend Context:\n{...}"} (ONLY if context provided),
    ...Conversation History Turns,
    {"role": "user", "content": "Current User Message"}
  ]
        ↓
Groq LLM Completion (openai/gpt-oss-120b)
        ↓
Receive AI Response
        ↓
Store User Message in Memory
        ↓
Store AI Response in Memory (latest 10 messages kept)
        ↓
Return Response (ChatResponse)
```

---

## 🔑 Groq API Key Setup

1. Sign up or log in to [Groq Console](https://console.groq.com/).
2. Navigate to **API Keys** and generate a new key.
3. Open `ai-service/.env` and paste your key:
   ```env
   GROQ_API_KEY=gsk_your_actual_groq_api_key_here
   GROQ_MODEL=openai/gpt-oss-120b
   ```

---

## 🚀 Getting Started on Windows

### 1. Navigate to the Service Directory
```powershell
cd ai-service
```

### 2. Activate Python Virtual Environment
- In **PowerShell**:
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- In **Command Prompt (cmd)**:
  ```cmd
  venv\Scripts\activate.bat
  ```

### 3. Install Dependencies
```powershell
pip install -r requirements.txt
```

### 4. Run the FastAPI Development Server
```powershell
uvicorn app.main:app --reload --port 8000
```

- **Root endpoint:** [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
- **Health check:** [http://127.0.0.1:8000/api/chat/health](http://127.0.0.1:8000/api/chat/health)
- **Interactive Swagger Docs:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

## 📡 API Endpoints

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Service status | 200 OK |
| `GET` | `/api/chat/health` | AI Chatbot health check | 200 OK |
| `POST` | `/api/chat` | AI Chatbot interaction with memory & optional context | 200 OK / 422 Unprocessable Entity |
| `DELETE` | `/api/chat/history/{user_id}` | Clear conversation memory for user | 200 OK |

---

### Swagger Request Examples (`POST /api/chat`)

#### 1. Request WITHOUT Context (General Guidance)
**Request Body:**
```json
{
  "message": "I want to become a backend developer. What should I learn first?",
  "user_id": "student_001",
  "role": "student"
}
```
**Expected Response Behavior:** The AI does **not** assume any grades or existing projects. It gives structured, practical guidance on backend fundamentals and asks the user for their current skills if they want a more personalized roadmap.

---

#### 2. Request WITH Trusted Backend Context (Personalized Guidance)
**Request Body:**
```json
{
  "message": "What should I learn next?",
  "user_id": "student_001",
  "role": "student",
  "context": {
    "goal": "backend developer",
    "skills": {
      "python": "beginner",
      "sql": "beginner"
    }
  }
}
```
**Expected Response Behavior:** The AI uses the provided Python and SQL beginner context and backend goal to tailor specific next learning milestones, without assuming other unstated skills.

---

#### 3. Coordinator Request Without Context
**Request Body:**
```json
{
  "message": "Which student should I prioritize for follow-up?",
  "user_id": "coord_101",
  "role": "coordinator"
}
```
**Expected Response Behavior:** The AI explains that no student performance or risk alert records were provided, and outlines what information is needed (e.g. attendance, milestone completion, test scores) to help prioritize.

---

### Clearing Conversation History (`DELETE /api/chat/history/{user_id}`)

**Request:**
```http
DELETE /api/chat/history/student_001
```

**Response (200 OK):**
```json
{
  "message": "Conversation history cleared successfully.",
  "user_id": "student_001",
  "cleared": true
}
```

---

## 🧪 Automated Testing

To run the complete test suite (22 unit & integration tests):
```powershell
pytest -v
```

---

## 🔮 Future Roadmap

- **Dynamic Backend Integration**: Connect Node.js backend to supply live `context` during chat requests.
- **Persistent Storage**: MongoDB session persistence for conversation memory across server restarts.
