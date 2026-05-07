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
