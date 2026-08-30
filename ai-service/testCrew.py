import os
from crewai import LLM
from dotenv import load_dotenv

load_dotenv()
print("GROQ_API_KEY:", bool(os.getenv("GROQ_API_KEY")))
print("GROQ_MODEL:", os.getenv("GROQ_MODEL"))

model_name = os.getenv("GROQ_MODEL", "")
model_id = model_name if model_name.startswith("openai/") else f"openai/{model_name}"
print("Computed model_id:", model_id)

try:
    llm = LLM(
        model=model_id,
        base_url="https://api.groq.com/openai/v1",
        api_key=os.getenv("GROQ_API_KEY", ""),
        temperature=0.0
    )
    print("LLM Initialized.")
    
    # Try a simple completion
    response = llm.call(messages=[{"role": "user", "content": "Hello"}])
    print("Response:", response)
except Exception as e:
    print("ERROR:", str(e))
