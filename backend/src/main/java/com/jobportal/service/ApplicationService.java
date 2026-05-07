package com.jobportal.service;

import com.jobportal.dto.ApplicationDto;
import com.jobportal.model.Application;
import com.jobportal.model.Job;
import com.jobportal.model.Skill;
import com.jobportal.model.User;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.SkillRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private SkillMatchingService skillMatchingService;

    @Transactional
    public ApplicationDto.ApplicationResponse applyForJob(ApplicationDto.ApplyRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + request.getJobId()));

        if (applicationRepository.existsByUserIdAndJobId(user.getId(), job.getId())) {
            throw new RuntimeException("You have already applied for this job");
        }

        double matchPercentage = skillMatchingService.calculateMatchPercentage(user.getId(), job);

        Application application = Application.builder()
                .user(user)
                .job(job)
                .matchPercentage(matchPercentage)
                .coverLetter(request.getCoverLetter())
                .build();

        application = applicationRepository.save(application);
        return mapToResponse(application);
    }

    public List<ApplicationDto.ApplicationResponse> getUserApplications(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return applicationRepository.findByUserId(user.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ApplicationDto.ApplicationResponse> getJobApplications(Long jobId, String username) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        // Allow only the job poster or admins
        if (job.getPostedBy() != null && !job.getPostedBy().getUsername().equals(username)) {
            throw new RuntimeException("Not authorized to view applications for this job");
        }

        return applicationRepository.findByJobId(jobId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ApplicationDto.ApplicationResponse updateApplicationStatus(Long applicationId, String status, String username) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        try {
            application.setStatus(Application.ApplicationStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status: " + status);
        }

        application = applicationRepository.save(application);
        return mapToResponse(application);
    }

    private ApplicationDto.ApplicationResponse mapToResponse(Application app) {
        ApplicationDto.ApplicationResponse response = new ApplicationDto.ApplicationResponse();
        response.setId(app.getId());
        response.setUserId(app.getUser().getId());
        response.setUsername(app.getUser().getUsername());
        response.setFullName(app.getUser().getFullName());
        response.setJobId(app.getJob().getId());
        response.setJobTitle(app.getJob().getTitle());
        response.setCompany(app.getJob().getCompany());
        response.setMatchPercentage(app.getMatchPercentage());
        response.setStatus(app.getStatus().name());
        response.setCoverLetter(app.getCoverLetter());
        response.setAppliedAt(app.getAppliedAt());

        List<Skill> userSkills = skillRepository.findByUserId(app.getUser().getId());
        response.setUserSkills(userSkills.stream().map(Skill::getSkillName).collect(Collectors.toList()));
        response.setRequiredSkills(app.getJob().getRequiredSkills());

        return response;
    }
}
