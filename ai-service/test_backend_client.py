import asyncio
import os

os.environ["BACKEND_BASE_URL"] = "http://localhost:6677"
os.environ["USE_MOCK_BACKEND"] = "false"

from app.services.backend_client import backend_client
from app.services.auth_context_service import AuthContext

async def main():
    # Force use_mock to false in case it was already instantiated
    backend_client.use_mock = False
    
    # Use the token we generated earlier
    token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhOTJiNGI0NDEyZDFjYjg2NzE1ZTI2OCIsImVtYWlsIjoic2h5YW1sYWxhbTIwMDZAZ21haWwuY29tIiwicm9sZSI6InN0dWRlbnQiLCJpYXQiOjE3ODgwMTc1NjEsImV4cCI6MTc5MDYwOTU2MX0.IxPQ_J6Urork32vO2DAXS3XSRTNNPb2WJom7DIyw1H4"
    auth = AuthContext(
        user_id="6a92b4b4412d1cb86715e268",
        role="student",
        access_token=token
    )
    
    print("Testing get_my_profile...")
    try:
        profile = await backend_client.get_my_profile(auth)
        print("Success:", profile)
    except Exception as e:
        print("Error:", e)

    print("\nTesting get_my_marks...")
    try:
        marks = await backend_client.get_my_marks(auth)
        print("Success:", marks)
    except Exception as e:
        print("Error:", e)

    print("\nTesting get_my_progress...")
    try:
        progress = await backend_client.get_my_progress(auth)
        print("Success:", progress)
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    asyncio.run(main())
