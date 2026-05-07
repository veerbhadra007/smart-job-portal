document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
});

async function loadProfile() {
    try {
        const profile = await api.get('/users/profile');
        
        // Update basic info
        document.getElementById('profile-name-display').textContent = profile.fullName;
        document.getElementById('profile-role-display').textContent = profile.role === 'EMPLOYER' ? 'Employer' : 'Job Seeker';
        document.getElementById('profile-email-display').textContent = profile.email;
        document.getElementById('profile-phone-display').textContent = profile.phone || 'Not set';
        document.getElementById('profile-location-display').textContent = profile.location || 'Not set';
        
        document.getElementById('profile-github-display').innerHTML = profile.github ? `<a href="${profile.github}" target="_blank" style="color:var(--primary)">${profile.github.replace('https://', '').replace('www.', '')}</a>` : 'Not set';
        document.getElementById('profile-linkedin-display').innerHTML = profile.linkedin ? `<a href="${profile.linkedin}" target="_blank" style="color:var(--primary)">${profile.linkedin.replace('https://', '').replace('www.', '')}</a>` : 'Not set';
        
        const avatarEl = document.getElementById('profile-avatar-display');
        if (profile.avatarUrl) {
            avatarEl.innerHTML = `<img src="${profile.avatarUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
        } else {
            avatarEl.innerHTML = profile.fullName.charAt(0).toUpperCase();
        }
        
        // Populate edit form
        document.getElementById('edit-fullname').value = profile.fullName || '';
        document.getElementById('edit-phone').value = profile.phone || '';
        document.getElementById('edit-location').value = profile.location || '';
        document.getElementById('edit-github').value = profile.github || '';
        document.getElementById('edit-linkedin').value = profile.linkedin || '';
        document.getElementById('edit-bio').value = profile.bio || '';
        
        // Handle Resume
        const resumeStatus = document.getElementById('resume-status');
        if (profile.resumePath) {
            resumeStatus.innerHTML = `
                <span style="color:var(--success)">✓ Resume uploaded</span>
                <a href="http://localhost:8080/api/users/resume/${profile.resumePath.split('/').pop()}" 
                   target="_blank" class="btn-outline btn-sm" style="margin-left:auto">View Resume</a>
            `;
            document.querySelector('.resume-upload-btn').innerHTML = '📎 Replace Resume';
        }
        
        // Render Skills
        renderSkills(profile.skills || []);
        
    } catch (err) {
        showToast("Error loading profile: " + err.message, "error");
    }
}

async function saveProfile() {
    const btn = document.querySelector('.card-header .btn-primary');
    const ogText = btn.textContent;
    btn.textContent = 'Saving...';
    btn.disabled = true;
    
    const payload = {
        fullName: document.getElementById('edit-fullname').value,
        phone: document.getElementById('edit-phone').value,
        location: document.getElementById('edit-location').value,
        bio: document.getElementById('edit-bio').value,
        github: document.getElementById('edit-github').value,
        linkedin: document.getElementById('edit-linkedin').value
    };
    
    try {
        const updated = await api.put('/users/profile', payload);
        showToast("Profile updated successfully");
        
        // Update display
        document.getElementById('profile-name-display').textContent = updated.fullName;
        document.getElementById('profile-phone-display').textContent = updated.phone || 'Not set';
        document.getElementById('profile-location-display').textContent = updated.location || 'Not set';
        
        // Update localstorage name
        localStorage.setItem('fullName', updated.fullName);
        const sidebarName = document.getElementById('sidebar-name');
        if (sidebarName) sidebarName.textContent = updated.fullName;
        
    } catch (err) {
        showToast(err.message, "error");
    } finally {
        btn.textContent = ogText;
        btn.disabled = false;
    }
}

async function uploadAvatar(input) {
    if (!input.files || input.files.length === 0) return;
    
    const file = input.files[0];
    if (!file.type.startsWith('image/')) {
        showToast("Only image files are allowed", "error");
        return;
    }
    
    const reader = new FileReader();
    reader.onload = async (e) => {
        const base64Image = e.target.result;
        
        try {
            const currentProfile = await api.get('/users/profile');
            currentProfile.avatarUrl = base64Image;
            await api.put('/users/profile', currentProfile);
            
            const avatarEl = document.getElementById('profile-avatar-display');
            avatarEl.innerHTML = `<img src="${base64Image}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
            
            const sidebarAvatar = document.getElementById('sidebar-avatar');
            if (sidebarAvatar) {
                sidebarAvatar.innerHTML = `<img src="${base64Image}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
            }
            
            showToast("Profile photo updated successfully!");
        } catch (err) {
            showToast(err.message, "error");
        }
    };
    reader.readAsDataURL(file);
}

async function uploadResume(input) {
    if (!input.files || input.files.length === 0) return;
    
    const file = input.files[0];
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];
    const fileName = file.name.toLowerCase();
    const isValid = allowedExtensions.some(ext => fileName.endsWith(ext));
    
    if (!isValid) {
        showToast("Only PDF, Word, and PPT files are allowed", "error");
        return;
    }
    
    const msgEl = document.getElementById('resume-upload-msg');
    msgEl.textContent = 'Uploading...';
    msgEl.classList.remove('hidden');
    msgEl.className = 'form-success'; // temporary style
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const res = await api.post('/users/resume', formData);
        showToast("Resume uploaded successfully!");
        msgEl.textContent = 'Upload complete.';
        setTimeout(() => msgEl.classList.add('hidden'), 3000);
        
        // Reload profile to get link
        loadProfile();
    } catch (err) {
        msgEl.textContent = err.message;
        msgEl.className = 'form-error';
        setTimeout(() => msgEl.classList.add('hidden'), 5000);
    }
}

// Skill Management
function renderSkills(skills) {
    const container = document.getElementById('skills-container');
    document.getElementById('skill-count-badge').textContent = `${skills.length} skills`;
    
    if (skills.length === 0) {
        container.innerHTML = '<div class="loading-state" style="width:100%"><p>No skills added yet.</p></div>';
        return;
    }
    
    let html = '';
    skills.forEach(skill => {
        html += `
            <div class="skill-card">
                <div class="skill-info">
                    <span class="skill-name" style="cursor:pointer; text-decoration:underline; color:var(--primary)" onclick="window.location.href='jobs.html?search=${encodeURIComponent(skill.skillName)}'" title="Find jobs for ${skill.skillName}">${skill.skillName}</span>
                    <span class="skill-level">
                        <span class="level-dot dot-${skill.level}"></span>
                        ${skill.level.charAt(0) + skill.level.slice(1).toLowerCase()}
                    </span>
                </div>
                <button class="skill-delete" onclick="deleteSkill(${skill.id})" title="Remove skill">✕</button>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

async function addSkill() {
    const nameInput = document.getElementById('new-skill-name');
    const levelSelect = document.getElementById('new-skill-level');
    
    const name = nameInput.value.trim();
    if (!name) {
        showToast("Please enter a skill name", "error");
        return;
    }
    
    try {
        await api.post('/users/skills', {
            skillName: name,
            level: levelSelect.value
        });
        
        nameInput.value = '';
        showToast("Skill added!");
        loadProfile(); // reload to get new list
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function deleteSkill(id) {
    try {
        await api.delete(`/users/skills/${id}`);
        showToast("Skill removed");
        loadProfile();
    } catch (err) {
        showToast(err.message, "error");
    }
}
