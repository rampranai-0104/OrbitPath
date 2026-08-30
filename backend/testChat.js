const loginAndChat = async (email, password, message) => {
    try {
        console.log(`\nLogging in as ${email}...`);
        const loginRes = await fetch('http://localhost:6677/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const loginData = await loginRes.json();
        if (!loginData.success) {
            console.error('Login failed:', loginData.message);
            return;
        }
        
        const token = loginData.token;
        console.log(`Logged in successfully. Sending message: "${message}" to AI service...`);
        
        const chatRes = await fetch('http://localhost:8011/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ message })
        });
        
        const chatData = await chatRes.json();
        console.log('\n--- CHATBOT RESPONSE ---');
        console.log(chatData.response);
        console.log('------------------------\n');
        
    } catch (err) {
        console.error('Test error:', err);
    }
};

const runTests = async () => {
    // 1. Test Student
    await loginAndChat('teststudent@orbitpath.org', 'Student123!', 'Show my marks');
    
    // 2. Test Coordinator
    await loginAndChat('kdhanu0607@gmail.com', 'Password123!', 'Show student details');
};

runTests();
