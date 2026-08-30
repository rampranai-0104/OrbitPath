import os
from crewai import LLM
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GROQ_API_KEY", "")

def test_model(model_str):
    try:
        print(f"\n--- Testing {model_str} ---")
        llm = LLM(
            model=model_str,
            base_url="https://api.groq.com/openai/v1",
            api_key=api_key,
            temperature=0.0
        )
        response = llm.call(messages=[{"role": "user", "content": "Hello"}])
        print("Success! Response:", response)
    except Exception as e:
        print("Failed:", str(e))

test_model("openai/openai/gpt-oss-120b")
test_model("groq/openai/gpt-oss-120b")
test_model("custom_openai/openai/gpt-oss-120b")
test_model("openai/gpt-oss-120b")
