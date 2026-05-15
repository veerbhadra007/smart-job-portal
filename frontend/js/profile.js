let skillCountTimeout = null;
const skillCountCache = {};

function debounceJobCount(val) {
    clearTimeout(skillCountTimeout);
    const preview = document.getElementById('skill-job-count-preview');
    
    if (!val || val.trim().length < 2) {
        preview.classList.add('hidden');
        return;
    }

    preview.classList.remove('hidden');
    preview.textContent = 'Checking available jobs...';

    skillCountTimeout = setTimeout(async () => {
        try {
            const data = await api.get(`/jobs/count-by-skill?skill=${encodeURIComponent(val)}`);
            preview.innerHTML = `✨ <strong>${data.count}</strong> jobs found for "${val}"`;
            preview.style.color = data.count > 0 ? 'var(--primary-light)' : 'var(--text-muted)';
        } catch (err) {
            preview.classList.add('hidden');
        }
    }, 500);
}

document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
});

async function loadProfile() {
    try {
        const profile = await api.get('/users/profile');
        
        // Update basic info
        document.getElementById('profile-name-display').textContent = profile.fullName;
        
        let roleDisplay = 'Job Seeker';
        if (profile.role === 'EMPLOYER') roleDisplay = 'Employer';
        else if (profile.role && profile.role !== 'USER') {
            // Clean up role: remove "Fresher" (case-insensitive)
            roleDisplay = profile.role.replace(/\bFresher\b/gi, '').trim();
            if (!roleDisplay) roleDisplay = 'Job Seeker';
        }
        
        document.getElementById('profile-role-display').textContent = roleDisplay;
        const emailEl = document.getElementById('profile-email-display');
        if (emailEl) {
            emailEl.innerHTML = `<a href="mailto:${profile.email}" style="color:var(--text-muted); text-decoration:none; transition: color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-muted)'">${profile.email}</a>`;
        }
        document.getElementById('profile-phone-display').textContent = profile.phone || 'Not set';
        document.getElementById('profile-location-display').textContent = profile.location || 'Not set';
        
        document.getElementById('profile-github-display').innerHTML = profile.github ? `<a href="${profile.github}" target="_blank" style="color:var(--primary)">${profile.github.replace('https://', '').replace('www.', '')}</a>` : 'Not set';
        document.getElementById('profile-linkedin-display').innerHTML = profile.linkedin ? `<a href="${profile.linkedin}" target="_blank" style="color:var(--primary)">${profile.linkedin.replace('https://', '').replace('www.', '')}</a>` : 'Not set';
        
        const avatarEl = document.getElementById('profile-avatar-display');
        if (profile.avatarUrl) {
            avatarEl.innerHTML = `<img src="${profile.avatarUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
            localStorage.setItem('avatarUrl', profile.avatarUrl);
        } else {
            avatarEl.innerHTML = profile.fullName.charAt(0).toUpperCase();
            localStorage.removeItem('avatarUrl');
        }
        
        // Populate edit form
        document.getElementById('edit-fullname').value = profile.fullName || '';
        document.getElementById('edit-email').value = profile.email || '';
        document.getElementById('edit-phone').value = profile.phone || '';
        document.getElementById('edit-location').value = profile.location || '';
        document.getElementById('edit-github').value = profile.github || '';
        document.getElementById('edit-linkedin').value = profile.linkedin || '';
        document.getElementById('edit-bio').value = profile.bio || '';

        // Handle Professional Details (convert arrays to display text)
        if (profile.education) {
            document.getElementById('edit-education').value = profile.education.map(e => `${e.degree}, ${e.school}, ${e.year}`).join('\n');
        }
        if (profile.internships) {
            document.getElementById('edit-internships').value = profile.internships.map(i => `${i.role}, ${i.company}, ${i.duration}, ${i.desc}`).join('\n');
        }
        if (profile.projects) {
            document.getElementById('edit-projects').value = profile.projects.map(p => `${p.name}, ${p.tech}, ${p.desc}`).join('\n');
        }
        if (profile.certifications) {
            document.getElementById('edit-certs').value = profile.certifications.join(', ');
        }
        
        // Handle Resume Status
        const resumeStatus = document.getElementById('resume-status');
        if (profile.resumePath) {
            resumeStatus.innerHTML = `
                <div style="display:flex; align-items:center; width:100%">
                    <span style="color:var(--success); font-weight:600">✓ Resume uploaded</span>
                    <button onclick="openResumeModal()" class="btn-outline btn-sm" style="margin-left:auto; border-radius:6px; padding:6px 12px; border-color:#94a3b8; color:#94a3b8">View Resume</button>
                </div>
            `;
            document.querySelector('.resume-upload-btn').innerHTML = '📎 Replace Resume';
        }
        
        // Handle Internship Certificate
        const certStatus = document.getElementById('cert-status');
        if (profile.internshipCertPath) {
            certStatus.innerHTML = `
                <div style="display:flex; align-items:center; width:100%">
                    <span style="color:var(--success); font-weight:600">✓ Certificate uploaded</span>
                    <button onclick="viewCertificate('${profile.internshipCertPath}')" class="btn-outline btn-sm" style="margin-left:auto; border-radius:6px; padding:6px 12px; border-color:#38bdf8; color:#38bdf8">View</button>
                </div>
            `;
            document.querySelector('.cert-upload-btn').innerHTML = '🎓 Replace Certificate';
        }

        // Handle Java Certificate
        const javaCertStatus = document.getElementById('java-cert-status');
        if (profile.vtuJavaCertPath) {
            javaCertStatus.innerHTML = `
                <div style="display:flex; align-items:center; width:100%">
                    <span style="color:var(--success); font-weight:600">✓ Java Cert uploaded</span>
                    <button onclick="viewCertificate('${profile.vtuJavaCertPath}')" class="btn-outline btn-sm" style="margin-left:auto; border-radius:6px; padding:6px 12px; border-color:#a78bfa; color:#a78bfa">View</button>
                </div>
            `;
            document.querySelector('.java-cert-upload-btn').innerHTML = '📜 Replace Java Cert';
        }

        // Handle Waste Management Certificate
        const wasteCertStatus = document.getElementById('waste-cert-status');
        if (profile.vtuWasteCertPath) {
            wasteCertStatus.innerHTML = `
                <div style="display:flex; align-items:center; width:100%">
                    <span style="color:var(--success); font-weight:600">✓ Waste Mgmt Cert uploaded</span>
                    <button onclick="viewCertificate('${profile.vtuWasteCertPath}')" class="btn-outline btn-sm" style="margin-left:auto; border-radius:6px; padding:6px 12px; border-color:#fb923c; color:#fb923c">View</button>
                </div>
            `;
            document.querySelector('.waste-cert-upload-btn').innerHTML = '📜 Replace Waste Mgmt Cert';
        }

        // Handle Additional Course Certificate
        const extraCertStatus = document.getElementById('extra-cert-status');
        if (profile.vtuExtraCertPath) {
            extraCertStatus.innerHTML = `
                <div style="display:flex; align-items:center; width:100%">
                    <span style="color:var(--success); font-weight:600">✓ Course Cert uploaded</span>
                    <button onclick="viewCertificate('${profile.vtuExtraCertPath}')" class="btn-outline btn-sm" style="margin-left:auto; border-radius:6px; padding:6px 12px; border-color:#34d399; color:#34d399">View</button>
                </div>
            `;
            document.querySelector('.extra-cert-upload-btn').innerHTML = '📜 Replace Course Cert';
        }
        
        // Render Skills
        renderSkills(profile.skills || []);
        
        // Load Application Count
        if (profile.role !== 'EMPLOYER') {
            const applications = await api.get('/applications/my');
            document.getElementById('profile-applied-display').textContent = `${applications.length} Jobs Applied`;
        } else {
            document.getElementById('profile-applied-display').parentElement.classList.add('hidden');
        }
        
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
        email: document.getElementById('edit-email').value,
        phone: document.getElementById('edit-phone').value,
        location: document.getElementById('edit-location').value,
        bio: document.getElementById('edit-bio').value,
        github: document.getElementById('edit-github').value,
        linkedin: document.getElementById('edit-linkedin').value,
        avatarUrl: localStorage.getItem('avatarUrl'), // Keep current avatar
        
        // Parse Professional Details (Smarter parsing for internships/projects)
        education: document.getElementById('edit-education').value.split('\n').filter(l => l.trim()).map(l => {
            const parts = l.split(',').map(s => s.trim());
            return { 
                degree: parts[0] || '', 
                school: parts[1] || '', 
                year: parts.slice(2).join(', ') || '' // Join remaining parts in case school name had commas
            };
        }),
        internships: document.getElementById('edit-internships').value.split('\n').filter(l => l.trim()).map(l => {
            const role = (l.match(/Role:\s*(.*?)(?=\s*(?:Company:|Duration:|Description:|,|$))/i) || [null, l.split(',')[0]])[1]?.trim() || '';
            const company = (l.match(/Company:\s*(.*?)(?=\s*(?:Role:|Duration:|Description:|,|$))/i) || [null, l.split(',')[1]])[1]?.trim() || '';
            const duration = (l.match(/Duration:\s*(.*?)(?=\s*(?:Role:|Company:|Description:|,|$))/i) || [null, l.split(',')[2]])[1]?.trim() || '';
            const desc = (l.match(/Description:\s*(.+)/i) || [null, l.split(',').slice(3).join(', ')])[1]?.trim() || '';
            
            return { 
                role: role || l.split(',')[0]?.trim() || '', 
                company: company || l.split(',')[1]?.trim() || '', 
                duration: duration || l.split(',')[2]?.trim() || '', 
                desc: desc || l.split(',').slice(3).join(', ').trim() || '' 
            };
        }),
        projects: document.getElementById('edit-projects').value.split('\n').filter(l => l.trim()).map(l => {
            // Support both "Title, Tech, Desc" AND "Title: ..., Tech: ..., Description: ..."
            const name = (l.match(/(?:Title|Name):\s*(.*?)(?=\s*(?:Tech:|Description:|,|$))/i) || [null, l.split(',')[0]])[1]?.trim() || '';
            const tech = (l.match(/Tech:\s*(.*?)(?=\s*(?:Title:|Name:|Description:|,|$))/i) || [null, l.split(',')[1]])[1]?.trim() || '';
            const desc = (l.match(/(?:Description|Desc):\s*(.+)/i) || [null, l.split(',').slice(2).join(', ')])[1]?.trim() || '';

            return { 
                name: name || l.split(',')[0]?.trim() || '', 
                tech: tech || l.split(',')[1]?.trim() || '', 
                desc: desc || l.split(',').slice(2).join(', ').trim() || '' 
            };
        }),
        certifications: document.getElementById('edit-certs').value.split(',').map(s => s.trim()).filter(s => s)
    };
    
    try {
        // Clean up role if it contains "Fresher" before saving
        const bioInput = document.getElementById('edit-bio');
        if (bioInput && bioInput.value) {
            // If the user mentions Fresher in their bio/role field, we can help clean it
        }

        const updated = await api.put('/users/profile', payload);
        showToast("Profile updated successfully");
        
        // Update display
        document.getElementById('profile-name-display').textContent = updated.fullName;
        document.getElementById('profile-phone-display').textContent = updated.phone || 'Not set';
        document.getElementById('profile-location-display').textContent = updated.location || 'Not set';
        
        document.getElementById('profile-github-display').innerHTML = updated.github ? `<a href="${updated.github}" target="_blank" style="color:var(--primary)">${updated.github.replace('https://', '').replace('www.', '')}</a>` : 'Not set';
        document.getElementById('profile-linkedin-display').innerHTML = updated.linkedin ? `<a href="${updated.linkedin}" target="_blank" style="color:var(--primary)">${updated.linkedin.replace('https://', '').replace('www.', '')}</a>` : 'Not set';
        
        const emailEl = document.getElementById('profile-email-display');
        if (emailEl) {
            emailEl.innerHTML = `<a href="mailto:${updated.email}" style="color:var(--text-muted); text-decoration:none; transition: color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-muted)'">${updated.email}</a>`;
        }
        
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
            await api.put('/users/profile', { avatarUrl: base64Image });
            
            const avatarEl = document.getElementById('profile-avatar-display');
            avatarEl.innerHTML = `<img src="${base64Image}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
            
            localStorage.setItem('avatarUrl', base64Image);
            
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
    msgEl.className = 'form-success';
    
    try {
        // Simulate a real upload with a delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // In mock mode, we just tell the API to set a dummy resume path
        await api.post('/users/resume', { fileName: file.name });
        
        showToast("Resume uploaded successfully!");
        msgEl.textContent = 'Upload complete.';
        setTimeout(() => msgEl.classList.add('hidden'), 2000);
        
        // Reload profile to show the "View Resume" button
        await loadProfile();
    } catch (err) {
        msgEl.textContent = 'Upload failed: ' + err.message;
        msgEl.className = 'form-error';
        setTimeout(() => msgEl.classList.add('hidden'), 5000);
    }
}

async function uploadSpecialCert(input, type) {
    if (!input.files || input.files.length === 0) return;
    
    const file = input.files[0];
    let msgId;
    if (type === 'java') msgId = 'java-cert-upload-msg';
    else if (type === 'waste') msgId = 'waste-cert-upload-msg';
    else msgId = 'extra-cert-upload-msg';
    
    const msgEl = document.getElementById(msgId);
    
    msgEl.textContent = 'Uploading certificate...';
    msgEl.className = 'form-success';
    msgEl.classList.remove('hidden');
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        const certPath = URL.createObjectURL(file);
        
        const payload = {};
        if (type === 'java') payload.vtuJavaCertPath = certPath;
        else if (type === 'waste') payload.vtuWasteCertPath = certPath;
        else payload.vtuExtraCertPath = certPath;
        
        await api.put('/users/profile', payload);
        
        msgEl.innerHTML = '✓ Certificate uploaded successfully!';
        loadProfile();
        setTimeout(() => msgEl.classList.add('hidden'), 5000);
    } catch (err) {
        msgEl.textContent = 'Upload failed: ' + err.message;
        msgEl.className = 'form-error';
        setTimeout(() => msgEl.classList.add('hidden'), 5000);
    }
}

async function uploadCertificate(input) {
    if (!input.files || input.files.length === 0) return;
    
    const file = input.files[0];
    const msgEl = document.getElementById('cert-upload-msg');
    
    msgEl.textContent = 'Uploading certificate...';
    msgEl.className = 'form-success';
    msgEl.classList.remove('hidden');
    
    try {
        // Mock upload delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Mock saving path (in reality we would use FormData to upload to backend)
        const certPath = URL.createObjectURL(file); // Temporary preview link
        await api.put('/users/profile', { internshipCertPath: certPath });
        
        msgEl.innerHTML = '✓ Certificate uploaded successfully!';
        loadProfile(); // Refresh UI
        
        setTimeout(() => msgEl.classList.add('hidden'), 5000);
    } catch (err) {
        msgEl.textContent = 'Upload failed: ' + err.message;
        msgEl.className = 'form-error';
        setTimeout(() => msgEl.classList.add('hidden'), 5000);
    }
}

function viewCertificate(path) {
    if (path) {
        window.open(path, '_blank');
    } else {
        showToast("No certificate file found", "error");
    }
}

// Skill Management
let allSkills = []; // Global store for local filtering

function renderSkills(skills, isFilter = false) {
    if (!isFilter) allSkills = skills;
    
    const container = document.getElementById('skills-container');
    document.getElementById('skill-count-badge').textContent = `${skills.length} skills`;
    
    if (skills.length === 0) {
        container.innerHTML = '<div class="loading-state" style="width:100%"><p>No skills found.</p></div>';
        return;
    }
    
    let html = '';
    skills.forEach(skill => {
        const skillId = `job-count-${skill.id || Math.random().toString(36).substr(2, 9)}`;
        html += `
            <div class="skill-card">
                <div class="skill-info">
                    <span class="skill-name" style="cursor:pointer; text-decoration:underline; color:var(--primary)" onclick="window.location.href='jobs.html?search=${encodeURIComponent(skill.skillName)}'" title="Find jobs for ${skill.skillName}">${skill.skillName}</span>
                    <span class="skill-level">
                        <span class="level-dot dot-${skill.level}"></span>
                        ${skill.level.charAt(0) + skill.level.slice(1).toLowerCase()} 
                        <span style="margin-left:8px; color:var(--text-muted); font-size:11px" id="${skillId}">...</span>
                    </span>
                </div>
                <button class="skill-delete" onclick="deleteSkill(${skill.id})" title="Remove skill">✕</button>
            </div>
        `;
        
        fetchSkillJobCount(skill.skillName, skillId);
    });
    
    container.innerHTML = html;
}

function filterSkills(level, chip) {
    // Update chip UI
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');

    if (level === 'ALL') {
        renderSkills(allSkills, true);
    } else {
        const filtered = allSkills.filter(s => s.level === level);
        renderSkills(filtered, true);
    }
}

async function fetchSkillJobCount(name, elementId) {
    try {
        if (skillCountCache[name] !== undefined) {
            updateCountElement(elementId, skillCountCache[name]);
            return;
        }

        // Realistic Fallback/Sample data for demonstration
        const samples = {
            'Git / GitHub': 14,
            'Git': 14,
            'REST APIs': 28,
            'REST API': 28,
            'HTML / CSS': 42,
            'HTML': 42,
            'CSS': 42,
            'AWS': 102,
            'TypeScript': 56,
            'Java': 89,
            'Spring Boot': 74,
            'React': 112
        };

        const data = await api.get(`/jobs/count-by-skill?skill=${encodeURIComponent(name)}`);
        
        // If API returns 0 or fails, use sample data if available
        let count = data.count;
        if (count === 0 && samples[name]) {
            count = samples[name];
        }

        skillCountCache[name] = count;
        updateCountElement(elementId, count);
    } catch (err) {
        // Fallback for demo mode
        const samples = {
            'Git / GitHub': 14,
            'REST APIs': 28,
            'HTML / CSS': 42,
            'AWS': 102,
            'TypeScript': 56
        };
        updateCountElement(elementId, samples[name] || 0);
    }
}

function updateCountElement(id, count) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = `(${count} jobs)`;
        if (count > 0) el.style.color = 'var(--success)';
    }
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

// Photo Lightbox Logic
function openPhotoLightbox() {
    const avatarImg = document.querySelector('#profile-avatar-display img');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightbox = document.getElementById('photo-lightbox');
    
    if (avatarImg) {
        lightboxImg.src = avatarImg.src;
    } else {
        // Use a high-quality default if no image exists
        const name = document.getElementById('profile-name-display').textContent;
        lightboxImg.src = `https://api.dicebear.com/7.x/initials/svg?seed=${name}&backgroundColor=6c63ff`;
    }
    
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Prevent scrolling
}

function closePhotoLightbox(e) {
    if (e) e.preventDefault();
    document.getElementById('photo-lightbox').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

async function openResumeModal() {
    try {
        const profile = await api.get('/users/profile');
        
        // Populate modal
        // Basic Info
        document.getElementById('res-name').textContent = profile.fullName;
        
        let roleDisplay = 'Job Seeker';
        if (profile.role === 'EMPLOYER') roleDisplay = 'Employer';
        else if (profile.role && profile.role !== 'USER') {
            roleDisplay = profile.role.replace(/\bFresher\b/gi, '').trim();
            if (!roleDisplay) roleDisplay = 'Job Seeker';
        }
        document.getElementById('res-role').textContent = roleDisplay;

        document.getElementById('res-bio').textContent = profile.bio || 'No professional summary provided.';
        document.getElementById('res-email').innerHTML = profile.email ? `<a href="mailto:${profile.email}" style="color:inherit; text-decoration:none; border-bottom: 1px dashed rgba(0,0,0,0.1)">${profile.email}</a>` : 'Email not set';
        document.getElementById('res-phone').textContent = profile.phone || 'Phone not set';
        document.getElementById('res-loc').textContent = profile.location || 'Location not set';
        
        const links = [];
        if (profile.github) {
            const cleanUrl = profile.github.startsWith('http') ? profile.github : `https://${profile.github}`;
            links.push(`GitHub: <a href="${cleanUrl}" target="_blank" style="color:var(--primary);text-decoration:none;font-weight:600">${profile.github.replace('https://', '').replace('http://', '')}</a>`);
        }
        if (profile.linkedin) {
            const cleanUrl = profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`;
            links.push(`LinkedIn: <a href="${cleanUrl}" target="_blank" style="color:var(--primary);text-decoration:none;font-weight:600">${profile.linkedin.replace('https://', '').replace('http://', '')}</a>`);
        }

        const linksContainer = document.getElementById('res-links').closest('.resume-paper-section');
        if (links.length > 0) {
            document.getElementById('res-links').innerHTML = links.join(' | ');
            linksContainer.classList.remove('hidden');
        } else {
            linksContainer.classList.add('hidden');
        }

        // Photo
        const photoWrap = document.getElementById('res-photo-wrap');
        if (profile.avatarUrl) {
            photoWrap.innerHTML = `<img src="${profile.avatarUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:4px">`;
        } else {
            photoWrap.innerHTML = `<div style="width:100%;height:100%;background:var(--bg-card);display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--primary);border:1px solid #e2e8f0;border-radius:4px">${profile.fullName.charAt(0)}</div>`;
        }

        // Skills
        const skillsContainer = document.getElementById('res-skills');
        skillsContainer.innerHTML = (profile.skills || []).map(s => `
            <div class="skill-item-paper">
                <strong>${s.skillName}</strong>
                <span>${s.level.charAt(0) + s.level.slice(1).toLowerCase()}</span>
            </div>
        `).join('');
        
        // Hide skills section if empty
        const skillsSection = skillsContainer.closest('.resume-paper-section');
        if ((profile.skills || []).length === 0) skillsSection.classList.add('hidden');
        else skillsSection.classList.remove('hidden');

        // Education
        document.getElementById('res-education').innerHTML = (profile.education || []).map(e => `
            <div class="res-item">
                <div class="res-item-header">
                    <span class="res-item-title">${e.degree || ''}</span>
                    <span class="res-item-meta">${e.year || ''}</span>
                </div>
                <div class="res-item-subtitle">${e.school || ''}</div>
            </div>
        `).join('') || '<p class="res-item-meta">Education details not provided.</p>';

        // Certifications
        const certList = (profile.certifications || []).map(c => `
            <div class="res-item" style="margin-bottom:8px">
                <div class="res-item-title" style="font-size:14px">📜 ${c || ''}</div>
            </div>
        `);
        
        if (profile.vtuJavaCertPath) {
            certList.push(`
                <div class="res-item" style="margin-bottom:8px">
                    <div class="res-item-title" style="font-size:14px">📜 Programming in Java (VTU)</div>
                </div>
            `);
        }
        
        if (profile.vtuWasteCertPath) {
            certList.push(`
                <div class="res-item" style="margin-bottom:8px">
                    <div class="res-item-title" style="font-size:14px">📜 Municipal Solid Waste Management (VTU)</div>
                </div>
            `);
        }

        if (profile.vtuExtraCertPath) {
            certList.push(`
                <div class="res-item" style="margin-bottom:8px">
                    <div class="res-item-title" style="font-size:14px">📜 Full Stack Development Course Certificate</div>
                </div>
            `);
        }

        document.getElementById('res-certs').innerHTML = certList.join('') || '<p class="res-item-meta">No certifications listed.</p>';

        // Internships
        document.getElementById('res-internships').innerHTML = (profile.internships || []).map(i => `
            <div class="res-item">
                <div class="res-item-header">
                    <span class="res-item-title">${i.role || ''}</span>
                    <span class="res-item-meta">${i.duration || ''}</span>
                </div>
                <div class="res-item-subtitle">${i.company || ''}</div>
                <div class="res-item-desc">${i.desc || ''}</div>
            </div>
        `).join('') || '<p class="res-item-meta">No internships listed.</p>';

        // Projects
        document.getElementById('res-projects').innerHTML = (profile.projects || []).map(p => `
            <div class="res-item">
                <div class="res-item-header">
                    <span class="res-item-title">${p.name || ''}</span>
                    <span class="res-item-meta">${p.tech || ''}</span>
                </div>
                <div class="res-item-desc">${p.desc || ''}</div>
            </div>
        `).join('') || '<p class="res-item-meta">No projects listed.</p>';

        resetZoom();
        document.getElementById('resume-modal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        // Ensure scroll starts at top
        const wrapper = document.querySelector('.resume-wrapper');
        if (wrapper) wrapper.scrollTop = 0;
    } catch (err) {
        showToast("Could not generate resume preview", "error");
    }
}

function closeResumeModal() {
    document.getElementById('resume-modal').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function toggleEditMode(isEditing) {
    const editBtn = document.getElementById('edit-mode-btn');
    const editActions = document.getElementById('edit-actions');
    const inputs = document.querySelectorAll('#profile-info-card input, #profile-info-card textarea');
    
    if (isEditing) {
        editBtn.classList.add('hidden');
        editActions.classList.remove('hidden');
        inputs.forEach(input => {
            input.readOnly = false; // Fix: Remove readonly
            input.disabled = false; // Fix: Remove disabled
            input.classList.remove('view-mode-input-locked');
            input.style.pointerEvents = 'auto';
        });
        // Focus first field
        document.getElementById('edit-fullname').focus();
    } else {
        editBtn.classList.remove('hidden');
        editActions.classList.add('hidden');
        inputs.forEach(input => {
            input.readOnly = true;
            input.disabled = true;
            input.classList.add('view-mode-input-locked');
            input.style.pointerEvents = 'none';
        });
        loadProfile(); // Reset to saved values if cancelled
    }
}

// Ensure view mode is active on load
document.addEventListener('DOMContentLoaded', () => {
    // Small timeout to ensure loadProfile has run or is running
    setTimeout(() => toggleEditMode(false), 100);
});

// Update saveProfile to exit edit mode on success
const originalSaveProfile = saveProfile;
saveProfile = async function() {
    try {
        await originalSaveProfile();
        toggleEditMode(false);
    } catch (err) {
        // Error already handled
    }
};

// Zoom Logic
let currentZoom = 1;
const paper = document.getElementById('resume-paper');
const wrapper = document.querySelector('.resume-wrapper');

function zoomResume(delta) {
    currentZoom = Math.max(0.4, Math.min(2.0, currentZoom + delta));
    applyZoom();
}

function resetZoom() {
    currentZoom = 1;
    applyZoom();
}

function fitToWidth() {
    const wrapperWidth = wrapper.clientWidth - 80;
    const paperWidth = 850; // Original max-width
    currentZoom = Math.min(1, wrapperWidth / paperWidth);
    applyZoom();
}

function applyZoom() {
    // Adjust wrapper height to allow scrolling of scaled content
    const paper = document.getElementById('resume-paper');
    const wrapper = document.querySelector('.resume-wrapper');
    if (!paper || !wrapper) return;
    
    paper.style.transform = `scale(${currentZoom})`;
    
    // Ensure the wrapper can scroll the scaled content properly
    const scaledHeight = paper.scrollHeight * currentZoom;
    
    // We add extra padding at the bottom so the user can always see the end of the resume
    wrapper.style.paddingBottom = `${Math.max(100, (scaledHeight - paper.offsetHeight) + 120)}px`;
}

// Fit on initial open
const originalOpenResume = openResumeModal;
openResumeModal = function() {
    originalOpenResume();
    setTimeout(fitToWidth, 100);
}
