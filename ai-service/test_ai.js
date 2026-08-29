const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhOTJiNGI0NDEyZDFjYjg2NzE1ZTI2OCIsImVtYWlsIjoic2h5YW1sYWxhbTIwMDZAZ21haWwuY29tIiwicm9sZSI6InN0dWRlbnQiLCJpYXQiOjE3ODgwMTc1NjEsImV4cCI6MTc5MDYwOTU2MX0.IxPQ_J6Urork32vO2DAXS3XSRTNNPb2WJom7DIyw1H4";
const user_id = "6a92b4b4412d1cb86715e268";

async function ask(msg) {
    console.log(`\n--- ASKING: ${msg} ---`);
    const res = await fetch("http://localhost:8000/api/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            message: msg,
            user_id: user_id,
            role: "student"
        })
    });
    
    if (!res.ok) {
        console.log("Error status:", res.status);
        const text = await res.text();
        console.log("Error body:", text);
    } else {
        const data = await res.json();
        console.log("Response:", data.response);
    }
}

async function run() {
    await ask("Show me my profile");
    await ask("What are my academic marks?");
    await ask("How am I progressing academically?");
}

run();
