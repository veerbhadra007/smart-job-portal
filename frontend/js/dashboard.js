document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
});

async function loadDashboardData() {
    try {
        const role = localStorage.getItem('role');
        
        if (role === 'EMPLOYER') {
            loadEmployerDashboard();
        } else {
            loadUserDashboard();
        }
    } catch (err) {
        console.error("Dashboard error:", err);
        showToast("Failed to load dashboard data", "error");
    }
}

async function loadUserDashboard() {
    try {
        const applications = await api.get('/applications/my');
        updateStats(applications);
        renderApplicationsTable(applications, false);
    } catch (err) {
        document.getElementById('applications-container').innerHTML = 
            `<div class="form-error">Error loading data: ${err.message}</div>`;
    }
}

async function loadEmployerDashboard() {
    try {
        const jobs = await api.get('/jobs');
        
        // Count total applicants across jobs
        let totalApplicants = 0;
        let recentApps = [];
        
        for (const job of jobs) {
            totalApplicants += job.applicantCount || 0;
            if (job.applicantCount > 0) {
                const jobApps = await api.get(`/applications/job/${job.id}`);
                recentApps = [...recentApps, ...jobApps];
            }
        }
        
        updateEmployerStats(jobs.length, totalApplicants, recentApps);
        renderApplicationsTable(recentApps, true);
        
        // Update header
        document.querySelector('.page-title').textContent = 'Employer Dashboard';
        document.querySelector('.card-title').textContent = 'Recent Applications Received';
        
    } catch (err) {
        document.getElementById('applications-container').innerHTML = 
            `<div class="form-error">Error loading data: ${err.message}</div>`;
    }
}

function updateStats(applications) {
    const total = applications.length;
    const reviewed = applications.filter(a => a.status === 'REVIEWED').length;
    const shortlisted = applications.filter(a => a.status === 'SHORTLISTED').length;
    const hired = applications.filter(a => a.status === 'HIRED').length;
    
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-reviewed').textContent = reviewed;
    document.getElementById('stat-shortlisted').textContent = shortlisted;
    document.getElementById('stat-hired').textContent = hired;
}

function updateEmployerStats(jobsCount, totalApplicants, applications) {
    const shortlisted = applications.filter(a => a.status === 'SHORTLISTED').length;
    const hired = applications.filter(a => a.status === 'HIRED').length;
    
    document.getElementById('stat-total').textContent = jobsCount;
    document.getElementById('stat-total').nextElementSibling.textContent = 'Active Jobs';
    
    document.getElementById('stat-reviewed').textContent = totalApplicants;
    document.getElementById('stat-reviewed').nextElementSibling.textContent = 'Total Applicants';
    
    document.getElementById('stat-shortlisted').textContent = shortlisted;
    document.getElementById('stat-hired').textContent = hired;
}

function renderApplicationsTable(applications, isEmployer) {
    const container = document.getElementById('applications-container');
    
    if (!applications || applications.length === 0) {
        container.innerHTML = `
            <div class="loading-state">
                <div style="font-size:40px;margin-bottom:10px">📭</div>
                <p>No applications found.</p>
                ${!isEmployer ? '<a href="jobs.html" class="btn-primary" style="margin-top:10px">Find Jobs</a>' : ''}
            </div>
        `;
        return;
    }
    
    // Sort newest first
    applications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    
    let html = `
        <div class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>${isEmployer ? 'Applicant' : 'Role'}</th>
                        <th>${isEmployer ? 'Job Applied' : 'Company'}</th>
                        <th>Match %</th>
                        <th>Status</th>
                        <th>Applied On</th>
                        ${isEmployer ? '<th>Action</th>' : ''}
                    </tr>
                </thead>
                <tbody>
    `;
    
    applications.forEach(app => {
        const date = new Date(app.appliedAt).toLocaleDateString();
        const matchClass = app.matchPercentage >= 70 ? 'match-high' : 
                          (app.matchPercentage >= 40 ? 'match-med' : 'match-low');
                          
        html += `
            <tr>
                <td>
                    ${isEmployer ? 
                        `<div class="job-title-cell">${app.fullName}</div><div class="company-cell">${app.username}</div>` : 
                        `<div class="job-title-cell">${app.jobTitle}</div>`
                    }
                </td>
                <td>
                    <div class="company-cell">${isEmployer ? app.jobTitle : app.company}</div>
                </td>
                <td>
                    <span class="match-badge ${matchClass}">${app.matchPercentage}%</span>
                </td>
                <td>
                    <span class="status-badge status-${app.status}" id="status-text-${app.id}">${app.status}</span>
                </td>
                <td><span style="color:var(--text-muted);font-size:13px">${date}</span></td>
                ${isEmployer ? `
                <td>
                    <select class="btn-outline btn-sm" onchange="updateStatus(${app.id}, this.value)">
                        <option value="APPLIED" ${app.status === 'APPLIED' ? 'selected' : ''}>Applied</option>
                        <option value="REVIEWED" ${app.status === 'REVIEWED' ? 'selected' : ''}>Reviewed</option>
                        <option value="SHORTLISTED" ${app.status === 'SHORTLISTED' ? 'selected' : ''}>Shortlist</option>
                        <option value="HIRED" ${app.status === 'HIRED' ? 'selected' : ''}>Hire</option>
                        <option value="REJECTED" ${app.status === 'REJECTED' ? 'selected' : ''}>Reject</option>
                    </select>
                </td>
                ` : ''}
            </tr>
        `;
    });
    
    html += `</tbody></table></div>`;
    container.innerHTML = html;
}

async function updateStatus(appId, newStatus) {
    try {
        await api.put(`/applications/${appId}/status`, { status: newStatus });
        const badge = document.getElementById(`status-text-${appId}`);
        if (badge) {
            badge.className = `status-badge status-${newStatus}`;
            badge.textContent = newStatus;
        }
        showToast('Status updated successfully');
    } catch (err) {
        showToast(err.message, 'error');
    }
}
