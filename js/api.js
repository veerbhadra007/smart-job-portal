// Mock API to make the frontend work without Java Backend
const api = {
    async request(endpoint, options = {}) {
        // Force update to user's real info if still using demo info
        const existing = localStorage.getItem('mockProfileV3');
        if (existing) {
            const p = JSON.parse(existing);
            if (p.email === 'fullstack.dev@example.com' || p.fullName === 'Demo Full Stack Developer') {
                p.fullName = 'Veerbhadra Swamy';
                p.email = 'veerbhadra@gmail.com';
                p.role = 'FULL STACK DEVELOPER FRESHER';
                localStorage.setItem('mockProfileV3', JSON.stringify(p));
            }
        }

        const { method = 'GET', body = null } = options;
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Initializing persistent fixed profile in localStorage
                if (!localStorage.getItem('mockProfileV3')) {
                    localStorage.setItem('mockProfileV3', JSON.stringify({
                        fullName: 'Veerbhadra Swamy',
                        email: 'veerbhadra@gmail.com',
                        role: 'FULL STACK DEVELOPER FRESHER',
                        phone: '+1 987 654 3210',
                        location: 'San Francisco, CA',
                        github: 'https://github.com/fullstackdev',
                        linkedin: 'https://linkedin.com/in/fullstackdev',
                        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=6c63ff',
                        bio: 'I am a passionate Full Stack Developer with 5 years of experience building scalable web applications. I specialize in React for the frontend and Java Spring Boot / Node.js for the backend. Experienced with databases, cloud deployments, and CI/CD pipelines.',
                        resumePath: null,
                        skills: [
                            { skillName: 'Java', level: 'ADVANCED' },
                            { skillName: 'Spring Boot', level: 'ADVANCED' },
                            { skillName: 'HTML', level: 'EXPERT' },
                            { skillName: 'CSS', level: 'EXPERT' },
                            { skillName: 'Bootstrap', level: 'ADVANCED' },
                            { skillName: 'REST API', level: 'EXPERT' },
                            { skillName: 'JDBC', level: 'ADVANCED' },
                            { skillName: 'MySQL', level: 'ADVANCED' },
                            { skillName: 'Git / GitHub', level: 'EXPERT' }
                        ],
                        education: [
                            { degree: 'Bachelor of Engineering in CS', school: 'VTU University', year: '2020 - 2024' }
                        ],
                        internships: [
                            { role: 'Java Developer Intern', company: 'TechSolutions Pvt Ltd', duration: '6 Months', desc: 'Worked on building RESTful APIs using Spring Boot and Hibernate.' }
                        ],
                        projects: [
                            { name: 'Job Portal', tech: 'Spring Boot, React, MySQL', desc: 'A full-stack platform with real-time matching and professional resume generation.' },
                            { name: 'Student Grade Management System', tech: 'Java, Spring Boot, MySQL, PDF Export', desc: 'Developed a comprehensive system for tracking student performance and exporting detailed reports.' },
                            { name: 'Netflix Clone', tech: 'React, Firebase, TMDB API', desc: 'Built a high-performance streaming UI with real-time movie data and user authentication.' },
                            { name: 'Weather App', tech: 'JavaScript, OpenWeather API', desc: 'Created a responsive weather tracking application with live location updates and forecasts.' }
                        ],
                        certifications: ['Full Stack Java Development', 'Google Cloud Fundamentals', 'Oracle Certified Associate']
                    }));
                }

                // Initializing persistent mock applications
                if (!localStorage.getItem('mockApplications')) {
                    localStorage.setItem('mockApplications', JSON.stringify([
                        {
                            id: 1,
                            jobTitle: 'Senior Full Stack Developer',
                            company: 'TechCorp Inc.',
                            matchPercentage: 95.0,
                            status: 'REVIEWED',
                            appliedAt: new Date(Date.now() - 172800000).toISOString()
                        },
                        {
                            id: 2,
                            jobTitle: 'Full Stack Engineer (Java/React)',
                            company: 'WebSolutions',
                            matchPercentage: 88.5,
                            status: 'SHORTLISTED',
                            appliedAt: new Date(Date.now() - 86400000).toISOString()
                        }
                    ]));
                }

                // Dashboard - My Applications
                if (endpoint.includes('/applications/my')) {
                    resolve(JSON.parse(localStorage.getItem('mockApplications')));
                    return;
                }
                
                const allJobsList = [
                    {
                        id: 1,
                        title: 'Senior Full Stack Developer',
                        company: 'TechCorp Inc.',
                        location: 'Remote (Online)',
                        jobType: 'FULL_TIME',
                        salaryRange: '$120k - $160k',
                        description: 'Looking for an experienced Full Stack developer with strong skills in React, Java Spring Boot, and MySQL to lead our engineering team.',
                        requiredSkills: ['React', 'Java', 'Spring Boot', 'MySQL', 'TypeScript'],
                        createdAt: new Date().toISOString(),
                        matchPercentage: 95.0
                    },
                    {
                        id: 2,
                        title: 'Full Stack Engineer (MERN)',
                        company: 'StartupX',
                        location: 'New York, NY (Offline / On-site)',
                        jobType: 'FULL_TIME',
                        salaryRange: '$100k - $130k',
                        description: 'Join our fast-growing startup! You will be building end-to-end features using MongoDB, Express, React, and Node.js.',
                        requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express'],
                        createdAt: new Date(Date.now() - 86400000).toISOString(),
                        matchPercentage: 80.0
                    },
                    {
                        id: 3,
                        title: 'Backend Developer (Java)',
                        company: 'Enterprise Solutions',
                        location: 'Chicago, IL (Hybrid)',
                        jobType: 'FULL_TIME',
                        salaryRange: '$110k - $140k',
                        description: 'Develop highly scalable microservices using Java and Spring Boot. Strong understanding of relational databases required.',
                        requiredSkills: ['Java', 'Spring Boot', 'Microservices', 'SQL', 'Docker'],
                        createdAt: new Date(Date.now() - 172800000).toISOString(),
                        matchPercentage: 85.0
                    },
                    {
                        id: 4,
                        title: 'Frontend React Developer',
                        company: 'Creative Agency',
                        location: 'Remote (Online)',
                        jobType: 'CONTRACT',
                        salaryRange: '$60 - $90/hr',
                        description: 'We need a UI expert to build pixel-perfect interfaces using React and modern CSS frameworks.',
                        requiredSkills: ['React', 'CSS', 'HTML', 'Figma', 'TypeScript'],
                        createdAt: new Date(Date.now() - 259200000).toISOString(),
                        matchPercentage: 70.0
                    },
                    {
                        id: 5,
                        title: 'Full Stack Web Developer',
                        company: 'Global E-commerce',
                        location: 'Austin, TX (Offline / On-site)',
                        jobType: 'FULL_TIME',
                        salaryRange: '$90k - $125k',
                        description: 'Maintain and scale our e-commerce platform. Looking for someone comfortable with both frontend and backend tasks.',
                        requiredSkills: ['JavaScript', 'HTML', 'CSS', 'SQL', 'Python'],
                        createdAt: new Date(Date.now() - 345600000).toISOString(),
                        matchPercentage: 60.0
                    }
                ];

                // Dynamically generate 1000 additional jobs
                const jobTitles = ['Frontend Developer', 'Backend Engineer', 'Full Stack Developer', 'Data Scientist', 'DevOps Engineer', 'UI/UX Designer', 'Product Manager', 'QA Tester', 'Cloud Architect', 'Mobile Developer'];
                const companies = ['TechCorp', 'InnoSoft', 'WebSolutions', 'Global Systems', 'StartupX', 'Enterprise AI', 'CloudNet', 'DataWorks', 'FinTech Solutions', 'HealthApp'];
                const locations = ['Remote (Online)', 'New York, NY (Offline)', 'San Francisco, CA (Hybrid)', 'London, UK (Offline)', 'Austin, TX (Remote)', 'Berlin, Germany (Hybrid)', 'Toronto, Canada (Offline)'];
                const skillSets = [
                    ['React', 'JavaScript', 'CSS', 'HTML'],
                    ['Java', 'Spring Boot', 'MySQL', 'Docker'],
                    ['Python', 'Django', 'PostgreSQL', 'AWS'],
                    ['Node.js', 'Express', 'MongoDB', 'React'],
                    ['Swift', 'iOS', 'Objective-C', 'Xcode'],
                    ['Kotlin', 'Android', 'Java', 'Mobile'],
                    ['Figma', 'Sketch', 'UI/UX', 'Design'],
                    ['Go', 'Kubernetes', 'Docker', 'Microservices'],
                    ['C#', '.NET', 'SQL Server', 'Azure'],
                    ['Python', 'TensorFlow', 'Pandas', 'Machine Learning']
                ];
                
                for (let i = 6; i <= 1005; i++) {
                    const titleStr = jobTitles[Math.floor(Math.random() * jobTitles.length)];
                    const companyStr = companies[Math.floor(Math.random() * companies.length)];
                    const locStr = locations[Math.floor(Math.random() * locations.length)];
                    const skills = skillSets[Math.floor(Math.random() * skillSets.length)];
                    const matchPct = Math.floor(Math.random() * 60) + 40; // 40-100%
                    
                    const jobTypeRoll = Math.random();
                    let type = 'FULL_TIME';
                    let loc = locStr;

                    if (jobTypeRoll > 0.85) {
                        type = 'INTERNSHIP';
                        loc = Math.random() > 0.5 ? 'Remote' : locStr;
                    } else if (jobTypeRoll > 0.7) {
                        type = 'REMOTE';
                        loc = 'Remote';
                    } else if (jobTypeRoll > 0.6) {
                        type = 'CONTRACT';
                    }
                    
                    allJobsList.push({
                        id: i,
                        title: titleStr + (type === 'INTERNSHIP' ? ' (Intern)' : (Math.random() > 0.5 ? ' (Senior)' : ' (Mid-Level)')),
                        company: companyStr,
                        location: loc,
                        jobType: type,
                        salaryRange: type === 'INTERNSHIP' ? `$${Math.floor(Math.random() * 20) + 20}k - $${Math.floor(Math.random() * 30) + 40}k` : `$${Math.floor(Math.random() * 60) + 70}k - $${Math.floor(Math.random() * 80) + 130}k`,
                        description: `We are looking for a talented ${titleStr} to join ${companyStr}. You will be working on exciting projects with a great team!`,
                        requiredSkills: skills,
                        createdAt: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
                        matchPercentage: matchPct
                    });
                }

                // Jobs - Total Count
                if (endpoint === '/jobs/count') {
                    resolve({ count: allJobsList.length });
                    return;
                }

                // Jobs - Count by skill
                if (endpoint.includes('/jobs/count-by-skill')) {
                    const urlParams = new URLSearchParams(endpoint.split('?')[1]);
                    const skill = (urlParams.get('skill') || '').toLowerCase();
                    const count = allJobsList.filter(job => 
                        job.requiredSkills.some(s => s.toLowerCase() === skill)
                    ).length;
                    resolve({ count });
                    return;
                }

                // Jobs - All Jobs or Search
                if (endpoint === '/jobs' || endpoint.includes('/jobs/search')) {
                    if (endpoint.includes('/jobs/search')) {
                        const urlParams = new URLSearchParams(endpoint.split('?')[1]);
                        const keyword = (urlParams.get('keyword') || '').toLowerCase();
                        const filtered = allJobsList.filter(job => {
                            const k = keyword.toLowerCase();
                            // Strict check: if it's a known skill, only show jobs with that skill
                            const hasSkill = job.requiredSkills.some(s => s.toLowerCase() === k);
                            const inText = job.title.toLowerCase().includes(k) || 
                                           job.company.toLowerCase().includes(k) || 
                                           job.description.toLowerCase().includes(k);
                            
                            return hasSkill || inText;
                        });
                        resolve(filtered);
                    } else {
                        resolve(allJobsList);
                    }
                    return;
                }

                // Jobs - Matching Jobs
                if (endpoint.includes('/jobs/matching')) {
                    resolve([
                        {
                            id: 1,
                            title: 'Senior Full Stack Developer',
                            company: 'TechCorp Inc.',
                            location: 'Remote',
                            jobType: 'FULL_TIME',
                            salaryRange: '$120k - $160k',
                            description: 'Looking for an experienced Full Stack developer with strong skills in React, Java Spring Boot, and MySQL to lead our engineering team.',
                            requiredSkills: ['React', 'Java', 'Spring Boot', 'MySQL', 'TypeScript'],
                            createdAt: new Date().toISOString(),
                            matchPercentage: 95.0
                        },
                        {
                            id: 3,
                            title: 'Backend Developer (Java)',
                            company: 'Enterprise Solutions',
                            location: 'Chicago, IL (Hybrid)',
                            jobType: 'FULL_TIME',
                            salaryRange: '$110k - $140k',
                            description: 'Develop highly scalable microservices using Java and Spring Boot. Strong understanding of relational databases required.',
                            requiredSkills: ['Java', 'Spring Boot', 'Microservices', 'SQL', 'Docker'],
                            createdAt: new Date(Date.now() - 172800000).toISOString(),
                            matchPercentage: 85.0
                        }
                    ]);
                    return;
                }

                // GET Profile
                if (endpoint.includes('/users/profile') && options.method === 'GET') {
                    resolve(JSON.parse(localStorage.getItem('mockProfileV3')));
                    return;
                }

                // UPDATE Profile
                if (endpoint.includes('/users/profile') && options.method === 'PUT') {
                    const currentProfile = JSON.parse(localStorage.getItem('mockProfileV3'));
                    const updates = JSON.parse(options.body);
                    const newProfile = { ...currentProfile, ...updates };
                    localStorage.setItem('mockProfileV3', JSON.stringify(newProfile));
                    resolve(newProfile);
                    return;
                }

                // ADD Skill
                if (endpoint.includes('/users/skills') && options.method === 'POST') {
                    const currentProfile = JSON.parse(localStorage.getItem('mockProfileV3'));
                    const newSkill = JSON.parse(options.body);
                    newSkill.id = Date.now(); // Generate a fake ID
                    currentProfile.skills.push(newSkill);
                    localStorage.setItem('mockProfileV3', JSON.stringify(currentProfile));
                    resolve({ success: true, skill: newSkill });
                    return;
                }

                // REMOVE Skill
                if (endpoint.includes('/users/skills') && options.method === 'DELETE') {
                    const skillId = parseInt(endpoint.split('/').pop());
                    const currentProfile = JSON.parse(localStorage.getItem('mockProfileV3'));
                    currentProfile.skills = currentProfile.skills.filter(s => s.id !== skillId);
                    localStorage.setItem('mockProfileV3', JSON.stringify(currentProfile));
                    resolve({ success: true });
                    return;
                }

                // Add Application
                if (endpoint.includes('/applications/apply')) {
                    const payload = JSON.parse(options.body);
                    const job = allJobsList.find(j => j.id === payload.jobId);
                    
                    if (!job) {
                        resolve({ success: false, message: 'Job not found' });
                        return;
                    }

                    const mockApps = JSON.parse(localStorage.getItem('mockApplications')) || [];
                    const newApp = {
                        id: Date.now(),
                        jobId: job.id,
                        jobTitle: job.title,
                        company: job.company,
                        matchPercentage: job.matchPercentage || 0,
                        status: 'APPLIED',
                        appliedAt: new Date().toISOString(),
                        coverLetter: payload.coverLetter
                    };

                    mockApps.unshift(newApp);
                    localStorage.setItem('mockApplications', JSON.stringify(mockApps));
                    
                    resolve({ success: true, application: newApp });
                    return;
                }
                
                // Profile Management
                if (endpoint === '/users/profile') {
                    const profile = JSON.parse(localStorage.getItem('mockProfileV3'));
                    if (method === 'GET') {
                        resolve(profile);
                    } else if (method === 'PUT') {
                        const payload = JSON.parse(options.body);
                        const updated = { ...profile, ...payload };
                        localStorage.setItem('mockProfileV3', JSON.stringify(updated));
                        resolve(updated);
                    }
                    return;
                }

                // Resume Upload
                if (endpoint === '/users/resume' && method === 'POST') {
                    // In mock mode, we just record that a resume was uploaded
                    const profile = JSON.parse(localStorage.getItem('mockProfileV3'));
                    profile.resumePath = 'uploads/mock-resume.pdf';
                    localStorage.setItem('mockProfileV3', JSON.stringify(profile));
                    resolve({ success: true, message: 'Resume uploaded successfully' });
                    return;
                }

                // Auth login/register
                if (endpoint.includes('/auth/')) {
                    const profile = JSON.parse(localStorage.getItem('mockProfileV3'));
                    resolve({
                        token: 'dummy-token',
                        userId: 1,
                        username: 'fullstackdev',
                        role: 'USER',
                        fullName: profile.fullName,
                        avatarUrl: profile.avatarUrl
                    });
                    return;
                }
                if (endpoint.includes('/applications/') && endpoint.includes('/status') && method === 'PUT') {
                    const appId = parseInt(endpoint.split('/')[2]);
                    const status = JSON.parse(options.body).status;
                    const mockApps = JSON.parse(localStorage.getItem('mockApplications'));
                    const appIndex = mockApps.findIndex(a => a.id === appId);
                    
                    if (appIndex !== -1) {
                        mockApps[appIndex].status = status;
                        localStorage.setItem('mockApplications', JSON.stringify(mockApps));
                        resolve(mockApps[appIndex]);
                    } else {
                        reject({ message: "Application not found" });
                    }
                    return;
                }

                // Applications - Withdraw/Delete
                if (method === 'DELETE' && endpoint.startsWith('/applications/')) {
                    const id = parseInt(endpoint.split('/').pop());
                    let apps = JSON.parse(localStorage.getItem('mockApplications') || '[]');
                    const initialCount = apps.length;
                    apps = apps.filter(a => a.id !== id);
                    
                    if (apps.length === initialCount) {
                        reject({ message: "Application not found" });
                    } else {
                        localStorage.setItem('mockApplications', JSON.stringify(apps));
                        resolve({ message: "Application withdrawn successfully" });
                    }
                    return;
                }

                // Default fallback
                resolve({});
            }, 300); // simulate network delay
        });
    },

    get: (endpoint) => api.request(endpoint, { method: 'GET' }),
    post: (endpoint, body) => api.request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
    put: (endpoint, body) => api.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (endpoint) => api.request(endpoint, { method: 'DELETE' })
};
