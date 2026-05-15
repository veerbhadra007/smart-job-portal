let allJobs = [];
let currentJobId = null;
let searchTimeout = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadJobs();
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    if (search) {
        document.getElementById('job-search').value = search;
        searchJobs(search);
    }
    const searchInput = document.getElementById('job-search');
    if (searchInput) searchInput.focus();
});

async function loadJobs() {
    try {
        const grid = document.getElementById('jobs-grid');
        grid.innerHTML = '<div class="loading-state" style="grid-column:1/-1"><div class="spinner"></div><p>Loading jobs...</p></div>';
        
        allJobs = await api.get('/jobs');
        renderJobs(allJobs);
    } catch (err) {
        document.getElementById('jobs-grid').innerHTML = 
            `<div class="form-error" style="grid-column:1/-1">Error loading jobs: ${err.message}</div>`;
    }
}

function renderJobs(jobs) {
    const grid = document.getElementById('jobs-grid');
    const countEl = document.getElementById('job-count');
    const keyword = document.getElementById('job-search').value;
    const count = jobs.length;
    
    if (keyword && keyword.trim() !== '') {
        const plural = count === 1 ? 'job is' : 'jobs are';
        countEl.innerHTML = `Found <strong style="color:var(--primary);font-size:18px">${count}</strong> ${plural} there for "<span style="color:var(--secondary)">${keyword}</span>" you can apply.`;
    } else {
        const plural = count === 1 ? 'job is' : 'jobs are';
        countEl.innerHTML = `Showing <strong style="color:var(--primary);font-size:18px">${count}</strong> available ${plural} there you can apply.`;
    }
    
    if (jobs.length === 0) {
        grid.innerHTML = `
            <div class="loading-state" style="grid-column:1/-1">
                <div style="font-size:40px;margin-bottom:10px">🔍</div>
                <p>No jobs found matching your criteria.</p>
            </div>
        `;
        return;
    }
    
    // Sort by match percentage (if available) then by date
    jobs.sort((a, b) => {
        if (a.matchPercentage !== undefined && b.matchPercentage !== undefined) {
            return b.matchPercentage - a.matchPercentage;
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    let html = '';
    jobs.forEach((job, index) => {
        const isEmployer = localStorage.getItem('role') === 'EMPLOYER';
        const isMyJob = job.postedByUsername === localStorage.getItem('username');
        
        // Format skills
        let skillsHtml = '';
        if (job.requiredSkills && job.requiredSkills.length > 0) {
            skillsHtml = job.requiredSkills.slice(0, 4).map(skill => 
                `<span class="skill-tag" style="cursor:pointer; transition:all 0.2s" onclick="handleSkillClick('${skill}')" onmouseover="this.style.background='var(--primary)'; this.style.color='white'" onmouseout="this.style.background='rgba(108, 99, 255, 0.1)'; this.style.color='var(--primary)'" title="Search for ${skill}">${skill}</span>`
            ).join('');
            if (job.requiredSkills.length > 4) {
                skillsHtml += `<span class="skill-tag">+${job.requiredSkills.length - 4} more</span>`;
            }
        }
        
        // Match percentage badge (only for job seekers)
        let matchHtml = '';
        if (!isEmployer && job.matchPercentage !== undefined) {
            const matchClass = job.matchPercentage >= 70 ? 'match-high' : 
                               (job.matchPercentage >= 40 ? 'match-med' : 'match-low');
            matchHtml = `<span class="match-badge ${matchClass}">🎯 ${job.matchPercentage}% Match</span>`;
        }
        
        // Action button
        let actionBtn = '';
        if (isEmployer && isMyJob) {
            actionBtn = `<button class="btn-outline btn-sm" onclick="deleteJob(${job.id})">Delete Job</button>`;
        } else if (!isEmployer) {
            actionBtn = `<button class="btn-primary btn-sm" onclick="openApplyModal(${job.id}, '${job.title.replace(/'/g, "\\'")}', ${job.matchPercentage || 0})">Apply Now</button>`;
        }
        
        html += `
            <div class="job-card">
                <div class="job-serial">#${index + 1}</div>
                <div class="job-header">
                    <div>
                        <div class="job-company">${job.company}</div>
                        <h3 class="job-title">${job.title}</h3>
                    </div>
                    ${matchHtml}
                </div>
                
                <div class="job-meta">
                    <span>📍 ${job.location || 'Remote'}</span>
                    <span>💼 ${job.jobType.replace('_', ' ')}</span>
                    ${job.salaryRange ? `<span>💰 ${job.salaryRange}</span>` : ''}
                </div>
                
                <p class="job-desc">${job.description}</p>
                
                <div class="job-skills">
                    ${skillsHtml}
                </div>
                
                <div class="job-footer">
                    <span style="font-size:12px;color:var(--text-muted)">Posted ${new Date(job.createdAt).toLocaleDateString()}</span>
                    ${actionBtn}
                </div>
            </div>
        `;
    });
    
    grid.innerHTML = html;
}

// Search and Filter
function debounceSearch(val) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        searchJobs(val);
    }, 500);
}

async function handleSkillClick(skill) {
    document.getElementById('job-search').value = skill;
    
    // Clear other filters
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.filter-chip')[0].classList.add('active'); // Reset to 'All Jobs'
    
    await searchJobs(skill);
    
    // Show toast with count
    const count = document.querySelectorAll('.job-card').length;
    const plural = count === 1 ? 'job is' : 'jobs are';
    showToast(`Great! ${count} ${plural} there for "${skill}" you can apply!`, 'success');
}

async function searchJobs(keyword) {
    const term = keyword !== undefined ? keyword : document.getElementById('job-search').value;
    
    if (!term || term.trim() === '') {
        renderJobs(allJobs);
        return;
    }
    
    try {
        const jobs = await api.get(`/jobs/search?keyword=${encodeURIComponent(term)}`);
        renderJobs(jobs);
        
        // Update active filter chip
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    } catch (err) {
        showToast("Search failed", "error");
    }
}

async function filterJobs(type, btn) {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('job-search').value = '';
    
    if (type === 'all') {
        renderJobs(allJobs);
    } else if (type === 'matching') {
        try {
            const grid = document.getElementById('jobs-grid');
            grid.innerHTML = '<div class="loading-state" style="grid-column:1/-1"><div class="spinner"></div><p>Finding your best matches...</p></div>';
            
            const jobs = await api.get('/jobs/matching');
            renderJobs(jobs);
        } catch (err) {
            showToast("Failed to get matching jobs", "error");
            renderJobs(allJobs);
        }
    }
}

function filterByType(type, btn) {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    
    const filtered = allJobs.filter(job => job.jobType === type);
    renderJobs(filtered);
}

async function deleteJob(id) {
    if (!confirm('Are you sure you want to delete this job posting?')) return;
    
    try {
        await api.delete(`/jobs/${id}`);
        showToast("Job deleted successfully");
        loadJobs(); // refresh
    } catch (err) {
        showToast(err.message, "error");
    }
}

// Apply Modal Logic
function openApplyModal(jobId, jobTitle, matchPct) {
    currentJobId = jobId;
    document.getElementById('modal-job-title').textContent = `Apply for: ${jobTitle}`;
    
    // Set match percentage
    document.getElementById('modal-match-pct').textContent = `${matchPct}%`;
    
    // Animate ring
    const circle = document.getElementById('match-circle');
    const circumference = 213.6; // 2 * pi * r (34)
    const offset = circumference - (matchPct / 100) * circumference;
    
    // Reset and animate
    circle.style.transition = 'none';
    circle.style.strokeDashoffset = circumference;
    
    setTimeout(() => {
        circle.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
        circle.style.strokeDashoffset = offset;
    }, 100);
    
    // Set text based on match
    const textEl = document.getElementById('modal-match-skills');
    if (matchPct >= 80) {
        textEl.innerHTML = `<strong>Great Match!</strong> Your skills align perfectly with this role. Your application will stand out to the employer.`;
    } else if (matchPct >= 50) {
        textEl.innerHTML = `<strong>Good Match.</strong> You have most of the required skills. Consider highlighting your relevant experience in the cover letter.`;
    } else {
        textEl.innerHTML = `<strong>Low Match.</strong> You might be missing some key skills for this role, but passion and fast learning can make up for it!`;
    }
    
    document.getElementById('cover-letter').value = '';
    document.getElementById('apply-modal').classList.remove('hidden');
}

function closeApplyModal() {
    document.getElementById('apply-modal').classList.add('hidden');
    currentJobId = null;
}

async function confirmApply() {
    if (!currentJobId) return;
    
    const btn = document.getElementById('confirm-apply-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner" style="width:16px;height:16px;border-width:2px;display:inline-block"></span>';
    btn.disabled = true;
    
    try {
        const payload = {
            jobId: currentJobId,
            coverLetter: document.getElementById('cover-letter').value
        };
        
        await api.post('/applications/apply', payload);
        
        closeApplyModal();
        showToast('Application submitted successfully! 🎉');
        if (typeof updateSidebarStats === 'function') {
            updateSidebarStats();
        }
    } catch (err) {
        alert(err.message);
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}
