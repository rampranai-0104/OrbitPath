const sendEmail = async ({ to, subject, text, html }) => {
    // Mock / placeholder email service
    console.log(`[EMAIL SERVICE] Mock Email sent to: ${to} | Subject: ${subject}`);
    return { success: true, messageId: `mock_${Date.now()}` };
};

module.exports = {
    sendEmail
};
