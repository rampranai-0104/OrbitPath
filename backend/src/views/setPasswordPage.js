const renderSetPasswordPage = (token = '') => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OrbitPath - Set Your Password</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
        body { background: #f0f4f8; display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 20px; }
        .card { background: white; width: 100%; max-width: 440px; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.08); overflow: hidden; }
        .header { background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); color: white; padding: 30px 25px; text-align: center; }
        .header h1 { font-size: 24px; font-weight: 700; margin-bottom: 6px; letter-spacing: -0.5px; }
        .header p { font-size: 14px; opacity: 0.9; }
        .form-container { padding: 30px 25px; }
        .form-group { margin-bottom: 20px; }
        label { display: block; font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
        input { width: 100%; padding: 12px 14px; border: 1.5px solid #d1d5db; border-radius: 8px; font-size: 15px; outline: none; transition: border-color 0.2s; }
        input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.15); }
        .hint { font-size: 12px; color: #6b7280; margin-top: 5px; }
        button { width: 100%; background: #2563eb; color: white; border: none; padding: 14px; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; transition: background 0.2s; }
        button:hover { background: #1d4ed8; }
        button:disabled { background: #93c5fd; cursor: not-allowed; }
        .alert { padding: 12px 14px; border-radius: 8px; font-size: 14px; margin-bottom: 20px; display: none; }
        .alert-error { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
        .alert-success { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; text-align: center; }
        .success-icon { font-size: 40px; margin-bottom: 10px; }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            <h1>OrbitPath</h1>
            <p>Student Account Password Setup</p>
        </div>
        <div class="form-container">
            <div id="alertError" class="alert alert-error"></div>
            
            <div id="successBox" class="alert alert-success">
                <div class="success-icon">🎉</div>
                <h3 style="margin-bottom: 6px; font-size: 18px;">Account Activated!</h3>
                <p style="font-size: 14px; line-height: 1.4;">Your password has been successfully set. You can now log in to the OrbitPath platform using your email.</p>
            </div>

            <form id="passwordForm">
                <input type="hidden" id="tokenInput" value="${token}">

                <div class="form-group">
                    <label for="newPassword">Create New Password</label>
                    <input type="password" id="newPassword" placeholder="At least 8 characters" required minlength="8">
                    <div class="hint">Must be at least 8 characters long</div>
                </div>

                <div class="form-group">
                    <label for="confirmPassword">Confirm Password</label>
                    <input type="password" id="confirmPassword" placeholder="Re-enter your password" required minlength="8">
                </div>

                <button type="submit" id="submitBtn">Activate Account</button>
            </form>
        </div>
    </div>

    <script>
        const form = document.getElementById('passwordForm');
        const alertError = document.getElementById('alertError');
        const successBox = document.getElementById('successBox');
        const submitBtn = document.getElementById('submitBtn');
        const urlParams = new URLSearchParams(window.location.search);
        const tokenFromUrl = urlParams.get('token') || document.getElementById('tokenInput').value;

        if (!tokenFromUrl) {
            alertError.textContent = 'Activation token missing. Please use the link sent to your email.';
            alertError.style.display = 'block';
            submitBtn.disabled = true;
        }

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            alertError.style.display = 'none';

            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            if (newPassword.length < 8) {
                alertError.textContent = 'Password must be at least 8 characters long.';
                alertError.style.display = 'block';
                return;
            }

            if (newPassword !== confirmPassword) {
                alertError.textContent = 'Passwords do not match. Please re-enter.';
                alertError.style.display = 'block';
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Activating...';

            try {
                const response = await fetch('/api/auth/set-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token: tokenFromUrl, newPassword })
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    form.style.display = 'none';
                    successBox.style.display = 'block';
                } else {
                    alertError.textContent = data.message || 'Failed to activate account. The link may have expired.';
                    alertError.style.display = 'block';
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Activate Account';
                }
            } catch (err) {
                alertError.textContent = 'Network error. Please make sure the server is running.';
                alertError.style.display = 'block';
                submitBtn.disabled = false;
                submitBtn.textContent = 'Activate Account';
            }
        });
    </script>
</body>
</html>`;
};

module.exports = { renderSetPasswordPage };
