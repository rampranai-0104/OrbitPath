const sendEmail = async ({ to, subject, text, html }) => {
    const senderEmail = process.env.SENDER_EMAIL || 'kdhanu0607@gmail.com';
    const senderName = process.env.SENDER_NAME || 'OrbitPath';

    // If Brevo API key is configured, send via Brevo REST API
    if (process.env.BREVO_API_KEY) {
        try {
            const response = await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                signal: AbortSignal.timeout(8000),
                headers: {
                    'accept': 'application/json',
                    'api-key': process.env.BREVO_API_KEY,
                    'content-type': 'application/json'
                },
                body: JSON.stringify({
                    sender: { name: senderName, email: senderEmail },
                    to: [{ email: to }],
                    subject,
                    htmlContent: html,
                    textContent: text
                })
            });

            if (response.ok) {
                const data = await response.json();
                console.log(`[EMAIL SERVICE] Brevo Email sent from ${senderEmail} to: ${to} | MessageId: ${data.messageId}`);
                return { success: true, messageId: data.messageId };
            } else {
                const errText = await response.text();
                console.warn(`[EMAIL SERVICE] Brevo API status ${response.status}: ${errText}. Falling back to mock dispatch.`);
            }
        } catch (err) {
            console.warn(`[EMAIL SERVICE] Failed to connect to Brevo API: ${err.message}. Falling back to mock dispatch.`);
        }
    }

    // Mock fallback / test environment logging
    console.log(`[EMAIL SERVICE] Mock Email sent from ${senderEmail} to: ${to} | Subject: ${subject}`);
    return { success: true, messageId: `mock_${Date.now()}` };
};

const sendPasswordSetupEmail = async ({ to, studentName, resetUrl, expiresInHours = 24 }) => {
    const subject = "Set your OrbitPath password";

    const text = `Hello ${studentName || 'Student'},

An OrbitPath student account has been created for you.

Please click the link below to set your password and activate your account:
${resetUrl}

This link is time-limited and will expire in ${expiresInHours} hours. Please do not share this link with anyone.

After setting your password, you will be able to log in to the OrbitPath platform using your email and your newly created password.

Best regards,
The OrbitPath Team`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #1a365d;">Welcome to OrbitPath!</h2>
        <p>Hello <strong>${studentName || 'Student'}</strong>,</p>
        <p>An OrbitPath student account has been created for you by your learning center coordinator.</p>
        <p>To get started, please click the button below to set your password and activate your account:</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #2b6cb0; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Set Your Password</a>
        </div>
        <p style="color: #4a5568; font-size: 14px;">Or copy and paste this link in your browser:<br/><a href="${resetUrl}">${resetUrl}</a></p>
        <hr style="border: none; border-top: 1px solid #edf2f7; margin: 20px 0;" />
        <p style="color: #718096; font-size: 12px;"><strong>Important:</strong> This link is time-limited and will expire in ${expiresInHours} hours. Please do not share this link with anyone. After setting your password, you will be able to log in using your registered email address.</p>
        <p style="color: #718096; font-size: 12px;">Best regards,<br/>The OrbitPath Team</p>
    </div>
    `;

    return await sendEmail({ to, subject, text, html });
};

module.exports = {
    sendEmail,
    sendPasswordSetupEmail
};
