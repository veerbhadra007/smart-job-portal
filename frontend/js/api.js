// Mock API to make the frontend work without Java Backend
const api = {
    async request(endpoint, options = {}) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Initializing persistent fixed profile in localStorage
                if (!localStorage.getItem('mockProfileV3')) {
                    localStorage.setItem('mockProfileV3', JSON.stringify({
                        fullName: 'Demo Full Stack Developer',
                        email: 'fullstack.dev@example.com',
                        role: 'USER',
                        phone: '+1 987 654 3210',
                        location: 'San Francisco, CA',
                        github: 'https://github.com/fullstackdev',
                        linkedin: 'https://linkedin.com/in/fullstackdev',
                        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=6c63ff',
                        bio: 'I am a passionate Full Stack Developer with 5 years of experience building scalable web applications. I specialize in React for the frontend and Java Spring Boot / Node.js for the backend. Experienced with databases, cloud deployments, and CI/CD pipelines.',
                        resumePath: null,
                        skills: [
                            { id: 1, skillName: 'React', level: 'EXPERT' },
                            { id: 2, skillName: 'JavaScript', level: 'EXPERT' },
                            { id: 3, skillName: 'Java', level: 'ADVANCED' },
                            { id: 4, skillName: 'Spring Boot', level: 'ADVANCED' },
                            { id: 5, skillName: 'Node.js', level: 'INTERMEDIATE' },
                            { id: 6, skillName: 'Express', level: 'INTERMEDIATE' },
                            { id: 7, skillName: 'MySQL', level: 'ADVANCED' },
                            { id: 8, skillName: 'MongoDB', level: 'INTERMEDIATE' },
                            { id: 9, skillName: 'TypeScript', level: 'INTERMEDIATE' },
                            { id: 10, skillName: 'Docker', level: 'INTERMEDIATE' },
                            { id: 11, skillName: 'Git / GitHub', level: 'EXPERT' },
                            { id: 12, skillName: 'AWS', level: 'BEGINNER' },
                            { id: 13, skillName: 'REST APIs', level: 'EXPERT' },
                            { id: 14, skillName: 'HTML / CSS', level: 'EXPERT' }
                        ]
                    }));
                }

                // Dashboard - My Applications
                if (endpoint.includes('/applications/my')) {
                    resolve([
                        {
                            id: 1,
                            jobTitle: 'Senior Full Stack Developer',
                            company: 'TechCorp Inc.',
                            matchPercentage: 95.0,
                            status: 'REVIEWED',
                            appliedAt: new Date().toISOString()
                        },
                        {
                            id: 2,
                            jobTitle: 'Full Stack Engineer (Java/React)',
                            company: 'WebSolutions',
                            matchPercentage: 88.5,
                            status: 'SHORTLISTED',
                            appliedAt: new Date(Date.now() - 86400000).toISOString()
                        }
                    ]);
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
                    
                    allJobsList.push({
                        id: i,
                        title: titleStr + (Math.random() > 0.5 ? ' (Senior)' : ' (Mid-Level)'),
                        company: companyStr,
                        location: locStr,
                        jobType: Math.random() > 0.8 ? 'CONTRACT' : 'FULL_TIME',
                        salaryRange: `$${Math.floor(Math.random() * 60) + 70}k - $${Math.floor(Math.random() * 80) + 130}k`,
                        description: `We are looking for a talented ${titleStr} to join ${companyStr}. You will be working on exciting projects with a great team!`,
                        requiredSkills: skills,
                        createdAt: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
                        matchPercentage: matchPct
                    });
                }

                // Jobs - All Jobs or Search
                if (endpoint === '/jobs' || endpoint.includes('/jobs/search')) {
                    if (endpoint.includes('/jobs/search')) {
                        const urlParams = new URLSearchParams(endpoint.split('?')[1]);
                        const keyword = (urlParams.get('keyword') || '').toLowerCase();
                        const filtered = allJobsList.filter(job => 
                            job.title.toLowerCase().includes(keyword) || 
                            job.company.toLowerCase().includes(keyword) || 
                            job.location.toLowerCase().includes(keyword) ||
                            job.description.toLowerCase().includes(keyword) ||
                            job.requiredSkills.some(s => s.toLowerCase().includes(keyword))
                        );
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
                    resolve({ success: true });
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
                        fullName: profile.fullName
                    });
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
