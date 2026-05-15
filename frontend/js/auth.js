document.addEventListener('DOMContentLoaded', () => {
    loadTotalJobCount();
});

async function loadTotalJobCount() {
    try {
        const data = await api.get('/jobs/count');
        const el = document.getElementById('total-jobs-stat');
        if (el) {
            // Animate number if possible, or just set it
            let count = data.count;
            if (count > 1000) {
                el.textContent = (count / 1000).toFixed(1) + 'K+';
            } else {
                el.textContent = count;
            }
        }
    } catch (err) {
        console.error("Failed to load job count", err);
        const el = document.getElementById('total-jobs-stat');
        if (el) el.textContent = '10K+'; // Fallback
    }
}

function showTab(tab) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginTab = document.getElementById('tab-login');
    const registerTab = document.getElementById('tab-register');
    
    if (tab === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        loginTab.classList.remove('active');
        registerTab.classList.add('active');
    }
}

function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        btn.textContent = '🔒';
    } else {
        input.type = 'password';
        btn.textContent = '👁';
    }
}

// Role Selector Logic
document.querySelectorAll('.role-option').forEach(option => {
    option.addEventListener('click', function() {
        document.querySelectorAll('.role-option').forEach(opt => opt.classList.remove('active'));
        this.classList.add('active');
        this.querySelector('input').checked = true;
    });
});

function setLoading(btnId, isLoading) {
    const btn = document.getElementById(btnId);
    const text = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.btn-loader');
    
    if (isLoading) {
        btn.disabled = true;
        text.classList.add('hidden');
        loader.classList.remove('hidden');
    } else {
        btn.disabled = false;
        text.classList.remove('hidden');
        loader.classList.add('hidden');
    }
}

function showError(elId, message) {
    const el = document.getElementById(elId);
    el.textContent = message;
    el.classList.remove('hidden');
}

function hideError(elId) {
    const el = document.getElementById(elId);
    el.classList.add('hidden');
}

function saveAuthData(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('userId', data.userId);
    localStorage.setItem('username', data.username);
    localStorage.setItem('role', data.role);
    localStorage.setItem('fullName', data.fullName);
    if (data.avatarUrl) localStorage.setItem('avatarUrl', data.avatarUrl);
}

async function handleLogin(e) {
    e.preventDefault();
    hideError('login-error');
    setLoading('login-btn', true);
    
    const payload = {
        usernameOrEmail: document.getElementById('login-username').value,
        password: document.getElementById('login-password').value
    };
    
    try {
        const response = await api.post('/auth/login', payload);
        saveAuthData(response);
        window.location.href = 'dashboard.html';
    } catch (err) {
        showError('login-error', err.message);
        setLoading('login-btn', false);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    hideError('register-error');
    setLoading('register-btn', true);
    
    const roleEl = document.querySelector('input[name="role"]:checked');
    const payload = {
        fullName: document.getElementById('reg-fullname').value,
        username: document.getElementById('reg-username').value,
        email: document.getElementById('reg-email').value,
        password: document.getElementById('reg-password').value,
        role: roleEl ? roleEl.value : 'USER'
    };
    
    try {
        const response = await api.post('/auth/register', payload);
        saveAuthData(response);
        window.location.href = 'dashboard.html';
    } catch (err) {
        showError('register-error', err.message);
        setLoading('register-btn', false);
    }
}

// Password Reset Logic (Multi-step)
function openResetModal() {
    document.getElementById('reset-modal').classList.remove('hidden');
    showResetStep(1);
}

function closeResetModal() {
    document.getElementById('reset-modal').classList.add('hidden');
}

function showResetStep(step) {
    document.getElementById('reset-step-1').classList.add('hidden');
    document.getElementById('reset-step-2').classList.add('hidden');
    document.getElementById('reset-step-3').classList.add('hidden');
    document.getElementById(`reset-step-${step}`).classList.remove('hidden');
    
    const msg = document.getElementById('reset-msg-global');
    msg.classList.add('hidden');
}

async function submitResetEmail(e) {
    e.preventDefault();
    const email = document.getElementById('reset-email').value;
    const msg = document.getElementById('reset-msg-global');
    
    msg.textContent = "Sending code...";
    msg.className = "form-success";
    msg.classList.remove('hidden');
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        showToast(`Verification code sent to ${email}`, 'success');
        showResetStep(2);
    } catch (err) {
        msg.textContent = "Error sending code.";
        msg.className = "form-error";
    }
}

async function submitResetCode(e) {
    e.preventDefault();
    const code = document.getElementById('reset-code').value;
    const msg = document.getElementById('reset-msg-global');
    
    if (code === "123456") { // Simulated static code
        msg.textContent = "Code verified! Choose your new password.";
        msg.className = "form-success";
        msg.classList.remove('hidden');
        setTimeout(() => showResetStep(3), 1000);
    } else {
        msg.textContent = "Invalid code. Use 123456 for testing.";
        msg.className = "form-error";
        msg.classList.remove('hidden');
    }
}

async function submitNewPassword(e) {
    e.preventDefault();
    const pass = document.getElementById('new-password').value;
    const confirm = document.getElementById('confirm-password').value;
    const msg = document.getElementById('reset-msg-global');
    
    if (pass !== confirm) {
        msg.textContent = "Passwords do not match!";
        msg.className = "form-error";
        msg.classList.remove('hidden');
        return;
    }
    
    msg.textContent = "Updating password...";
    msg.className = "form-success";
    msg.classList.remove('hidden');
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        showToast("Password reset successful! You can now login.", 'success');
        closeResetModal();
    } catch (err) {
        msg.textContent = "Error updating password.";
        msg.className = "form-error";
    }
}

// Forgot Password Flow
function openForgotPassword(e) {
    if (e) e.preventDefault();
    document.getElementById('forgot-password-modal').classList.remove('hidden');
    showStep('email');
}

function closeForgotPassword() {
    document.getElementById('forgot-password-modal').classList.add('hidden');
}

function showStep(stepName) {
    const steps = ['email', 'code', 'new-password'];
    steps.forEach(s => {
        const el = document.getElementById(`step-${s}`);
        if (el) el.classList.add('hidden');
    });
    document.getElementById(`step-${stepName}`).classList.remove('hidden');
    
    // Update title based on step
    const title = document.getElementById('forgot-title');
    if (stepName === 'email') title.textContent = 'Reset Password 🔒';
    if (stepName === 'code') title.textContent = 'Verify Code 🔢';
    if (stepName === 'new-password') title.textContent = 'New Password ✨';
}

async function sendResetCode() {
    const email = document.getElementById('forgot-email').value;
    if (!email) {
        showToast('Please enter your email', 'error');
        return;
    }
    
    const btn = document.querySelector('#step-email .btn-primary');
    const loader = btn.querySelector('.btn-loader');
    const text = btn.querySelector('.btn-text');
    
    loader.classList.remove('hidden');
    text.style.opacity = '0';
    btn.disabled = true;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        // Using the code requested by the user
        const mockCode = "123456";
        showToast(`Verification code [ ${mockCode} ] sent to ${email} 📧`, 'success', 5000);
        showStep('code');
    } catch (err) {
        showToast('Failed to send code', 'error');
    } finally {
        loader.classList.add('hidden');
        text.style.opacity = '1';
        btn.disabled = false;
    }
}

async function verifyResetCode() {
    const code = document.getElementById('verification-code').value;
    
    if (code !== '123456') {
        showToast('Invalid verification code. Try 123456', 'error');
        return;
    }
    
    const btn = document.querySelector('#step-code .btn-primary');
    const loader = btn.querySelector('.btn-loader');
    const text = btn.querySelector('.btn-text');
    
    loader.classList.remove('hidden');
    text.style.opacity = '0';
    btn.disabled = true;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1200));
        showToast('Code verified successfully!', 'success');
        showStep('new-password');
    } catch (err) {
        showToast('Verification failed', 'error');
    } finally {
        loader.classList.add('hidden');
        text.style.opacity = '1';
        btn.disabled = false;
    }
}

async function resetPasswordFinal() {
    const pass = document.getElementById('new-password').value;
    const confirm = document.getElementById('confirm-password').value;
    
    if (!pass || pass.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
    }
    
    if (pass !== confirm) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    const btn = document.querySelector('#step-new-password .btn-primary');
    const loader = btn.querySelector('.btn-loader');
    const text = btn.querySelector('.btn-text');
    
    loader.classList.remove('hidden');
    text.style.opacity = '0';
    btn.disabled = true;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1800));
        showToast('Password updated successfully! You can now sign in.', 'success');
        closeForgotPassword();
    } catch (err) {
        showToast('Failed to update password', 'error');
    } finally {
        loader.classList.add('hidden');
        text.style.opacity = '1';
        btn.disabled = false;
    }
}

async function handleSocialLogin(provider) {
    // Find all social buttons and the specific one clicked
    const socialBtns = document.querySelectorAll('.social-btn');
    const targetBtn = Array.from(socialBtns).find(btn => btn.textContent.trim().includes(provider));
    const mainBtn = document.getElementById('login-btn') || document.getElementById('register-btn');
    
    if (targetBtn) {
        targetBtn.style.opacity = '0.7';
        targetBtn.style.pointerEvents = 'none';
        const originalHtml = targetBtn.innerHTML;
        targetBtn.innerHTML = `<span class="btn-loader"></span> Connecting...`;
    }

    if (mainBtn) mainBtn.disabled = true;
    
    showToast(`Connecting to ${provider}...`, 'success');
    
    try {
        // Simulate a more realistic OAuth delay
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        const mockData = {
            token: 'mock-oauth-' + Math.random().toString(36).substr(2, 9),
            userId: provider === 'Google' ? 101 : 102,
            username: provider === 'Google' ? 'google_user' : 'github_dev',
            fullName: provider === 'Google' ? 'Google User' : 'GitHub Developer',
            role: 'USER',
            avatarUrl: provider === 'Google' 
                ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=Google&backgroundColor=6c63ff'
                : 'https://api.dicebear.com/7.x/avataaars/svg?seed=GitHub&backgroundColor=4facfe'
        };
        
        saveAuthData(mockData);
        showToast(`Welcome, ${mockData.fullName}!`, 'success');
        
        // Immediate redirect is better for UX
        window.location.href = 'dashboard.html';
        
    } catch (err) {
        console.error("Social login error:", err);
        showToast(`Failed to sign in with ${provider}`, 'error');
        
        // Reset buttons on error
        const targetBtnReset = Array.from(document.querySelectorAll('.social-btn')).find(btn => btn.textContent.trim().includes(provider));
        if (targetBtnReset) {
            targetBtnReset.style.opacity = '1';
            targetBtnReset.style.pointerEvents = 'auto';
            targetBtnReset.innerHTML = provider === 'Google' ? 
                '<img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google"> Google' : 
                '<img src="https://www.svgrepo.com/show/512317/github-142.svg" alt="GitHub"> GitHub';
        }
        if (mainBtn) mainBtn.disabled = false;
    }
}
