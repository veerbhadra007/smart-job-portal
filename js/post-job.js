let requiredSkillsList = [];

// Ensure only employers can access
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('role') !== 'EMPLOYER') {
        window.location.href = 'dashboard.html';
    }
});

function handleSkillKey(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        addReqSkill();
    }
}

function addReqSkill() {
    const input = document.getElementById('req-skill-input');
    const val = input.value.trim();
    
    if (!val) return;
    
    if (requiredSkillsList.includes(val.toLowerCase())) {
        showToast("Skill already added", "error");
        input.value = '';
        return;
    }
    
    requiredSkillsList.push(val);
    input.value = '';
    renderSkillsTags();
}

function removeReqSkill(index) {
    requiredSkillsList.splice(index, 1);
    renderSkillsTags();
}

function renderSkillsTags() {
    const container = document.getElementById('req-skills-tags');
    let html = '';
    
    requiredSkillsList.forEach((skill, idx) => {
        html += `
            <div class="tag">
                ${skill}
                <button type="button" class="tag-remove" onclick="removeReqSkill(${idx})">✕</button>
            </div>
        `;
    });
    
    if (requiredSkillsList.length === 0) {
        html = '<span style="color:var(--text-muted);font-size:14px;padding:8px">No skills added yet</span>';
    }
    
    container.innerHTML = html;
}

async function submitJob(e) {
    e.preventDefault();
    
    const errorEl = document.getElementById('post-job-error');
    const successEl = document.getElementById('post-job-success');
    errorEl.classList.add('hidden');
    successEl.classList.add('hidden');
    
    if (requiredSkillsList.length === 0) {
        errorEl.textContent = 'Please add at least one required skill';
        errorEl.classList.remove('hidden');
        return;
    }
    
    const btn = document.getElementById('post-job-btn');
    const btnText = document.getElementById('post-job-btn-text');
    btn.disabled = true;
    btnText.textContent = 'Posting...';
    
    const payload = {
        title: document.getElementById('job-title').value,
        company: document.getElementById('job-company').value,
        description: document.getElementById('job-description').value,
        location: document.getElementById('job-location').value,
        salaryRange: document.getElementById('job-salary').value,
        jobType: document.getElementById('job-type').value,
        experienceLevel: document.getElementById('job-exp').value,
        requiredSkills: requiredSkillsList
    };
    
    try {
        await api.post('/jobs', payload);
        
        successEl.textContent = 'Job posted successfully! Redirecting...';
        successEl.classList.remove('hidden');
        
        setTimeout(() => {
            window.location.href = 'jobs.html';
        }, 1500);
        
    } catch (err) {
        errorEl.textContent = err.message;
        errorEl.classList.remove('hidden');
        btn.disabled = false;
        btnText.textContent = '🚀 Post Job';
    }
}
