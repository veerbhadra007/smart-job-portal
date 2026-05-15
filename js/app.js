// Global App Logic

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupSidebar();
});

function checkAuth() {
    const token = localStorage.getItem('token');
    const path = window.location.pathname;
    const isAuthPage = path.endsWith('index.html') || path.endsWith('login.html') || path.endsWith('register.html') || path === '/';

    if (!token && !isAuthPage) {
        window.location.href = 'index.html';
        return;
    }

    if (token && isAuthPage) {
        window.location.href = 'dashboard.html';
        return;
    }

    if (token) {
        setupUserUI();
    }
}

function setupUserUI() {
    const role = localStorage.getItem('role');
    const name = localStorage.getItem('fullName') || localStorage.getItem('username');

    // Setup Sidebar Info
    const sidebarName = document.getElementById('sidebar-name');
    const sidebarRole = document.getElementById('sidebar-role');
    const sidebarAvatar = document.getElementById('sidebar-avatar');

    const avatarUrl = localStorage.getItem('avatarUrl');
    if (sidebarName) sidebarName.textContent = name;
    
    let roleDisplay = 'Job Seeker';
    if (role === 'EMPLOYER') roleDisplay = 'Employer';
    else if (role && role !== 'USER' && role !== 'null') {
        // Clean up role: remove "Fresher" (case-insensitive)
        roleDisplay = role.replace(/\bFresher\b/gi, '').trim();
        if (!roleDisplay) roleDisplay = 'Job Seeker';
    }
    
    if (sidebarRole) sidebarRole.textContent = roleDisplay;
    
    if (sidebarAvatar) {
        if (avatarUrl && avatarUrl !== 'null') {
            sidebarAvatar.innerHTML = `<img src="${avatarUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
        } else if (name) {
            sidebarAvatar.textContent = name.charAt(0).toUpperCase();
        }
    }

    // Show/Hide Employer specific features
    if (role === 'EMPLOYER') {
        const employerElements = document.querySelectorAll('.employer-only');
        employerElements.forEach(el => el.classList.remove('hidden'));
    } else {
        updateSidebarStats();
    }
}

async function updateSidebarStats() {
    try {
        const token = localStorage.getItem('token');
        if (!token) return;

        // Fetch applications to get count
        // Note: Using the API directly here
        const response = await fetch(`${api.baseUrl}/applications/my`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const applications = await response.json();
            const count = applications.length;
            const badge = document.getElementById('applied-count-badge');
            if (badge) {
                badge.textContent = count;
                if (count > 0) {
                    badge.classList.remove('hidden');
                } else {
                    badge.classList.add('hidden');
                }
            }
        }
    } catch (err) {
        console.error("Failed to update sidebar stats:", err);
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('open');
    }
}

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}

function showToast(message, type = 'success') {
    // Simple custom toast implementation
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.padding = '12px 24px';
    toast.style.borderRadius = '8px';
    toast.style.color = 'white';
    toast.style.fontWeight = '500';
    toast.style.zIndex = '9999';
    toast.style.transition = 'all 0.3s ease';
    toast.style.transform = 'translateY(100px)';
    toast.style.opacity = '0';

    if (type === 'success') {
        toast.style.background = '#10B981';
        toast.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
    } else {
        toast.style.background = '#EF4444';
        toast.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
    }

    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.transform = 'translateY(0)';
        toast.style.opacity = '1';
    });

    setTimeout(() => {
        toast.style.transform = 'translateY(100px)';
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
