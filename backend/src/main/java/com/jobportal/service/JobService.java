package com.jobportal.service;

import com.jobportal.dto.JobDto;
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

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private SkillMatchingService skillMatchingService;

    @Transactional
    public JobDto.JobResponse createJob(JobDto.CreateJobRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job.JobType jobType = Job.JobType.FULL_TIME;
        if (request.getJobType() != null) {
            try { jobType = Job.JobType.valueOf(request.getJobType().toUpperCase()); } catch (Exception ignored) {}
        }

        Job.ExperienceLevel expLevel = Job.ExperienceLevel.MID;
        if (request.getExperienceLevel() != null) {
            try { expLevel = Job.ExperienceLevel.valueOf(request.getExperienceLevel().toUpperCase()); } catch (Exception ignored) {}
        }

        Job job = Job.builder()
                .title(request.getTitle())
                .company(request.getCompany())
                .description(request.getDescription())
                .location(request.getLocation())
                .salaryRange(request.getSalaryRange())
                .jobType(jobType)
                .experienceLevel(expLevel)
                .requiredSkills(request.getRequiredSkills())
                .postedBy(user)
                .build();

        job = jobRepository.save(job);
        return mapToJobResponse(job, null);
    }

    public List<JobDto.JobResponse> getAllJobs(String currentUsername) {
        List<Job> jobs = jobRepository.findByActiveTrue();
        Long userId = currentUsername != null ? getUserIdByUsername(currentUsername) : null;
        return jobs.stream().map(job -> mapToJobResponse(job, userId)).collect(Collectors.toList());
    }

    public JobDto.JobResponse getJobById(Long jobId, String currentUsername) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + jobId));
        Long userId = currentUsername != null ? getUserIdByUsername(currentUsername) : null;
        return mapToJobResponse(job, userId);
    }

    public List<JobDto.JobResponse> getMatchingJobs(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Skill> userSkills = skillRepository.findByUserId(user.getId());
        List<String> userSkillNames = userSkills.stream()
                .map(Skill::getSkillName)
                .collect(Collectors.toList());

        List<Job> allJobs = jobRepository.findByActiveTrue();
        return allJobs.stream()
                .map(job -> {
                    double matchPct = skillMatchingService.calculateMatchPercentage(userSkillNames, job.getRequiredSkills());
                    JobDto.JobResponse res = mapToJobResponse(job, user.getId());
                    res.setMatchPercentage(matchPct);
                    return res;
                })
                .filter(j -> j.getMatchPercentage() > 0)
                .sorted((a, b) -> Double.compare(b.getMatchPercentage(), a.getMatchPercentage()))
                .collect(Collectors.toList());
    }

    public List<JobDto.JobResponse> searchJobs(String keyword, String currentUsername) {
        List<Job> jobs = jobRepository.searchJobs(keyword);
        Long userId = currentUsername != null ? getUserIdByUsername(currentUsername) : null;
        return jobs.stream().map(job -> mapToJobResponse(job, userId)).collect(Collectors.toList());
    }

    @Transactional
    public void deleteJob(Long jobId, String username) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        if (!job.getPostedBy().getUsername().equals(username)) {
            throw new RuntimeException("Not authorized to delete this job");
        }
        job.setActive(false);
        jobRepository.save(job);
    }

    public long getTotalJobCount() {
        return jobRepository.countByActiveTrue();
    }

    public long getJobCountBySkill(String skillName) {
        return jobRepository.countBySkill(skillName);
    }

    private JobDto.JobResponse mapToJobResponse(Job job, Long currentUserId) {
        JobDto.JobResponse response = new JobDto.JobResponse();
        response.setId(job.getId());
        response.setTitle(job.getTitle());
        response.setCompany(job.getCompany());
        response.setDescription(job.getDescription());
        response.setLocation(job.getLocation());
        response.setSalaryRange(job.getSalaryRange());
        response.setJobType(job.getJobType().name());
        response.setExperienceLevel(job.getExperienceLevel().name());
        response.setRequiredSkills(job.getRequiredSkills());
        response.setActive(job.isActive());
        response.setCreatedAt(job.getCreatedAt());
        if (job.getPostedBy() != null) {
            response.setPostedById(job.getPostedBy().getId());
            response.setPostedByUsername(job.getPostedBy().getUsername());
        }
        response.setApplicantCount((int) applicationRepository.countByJobId(job.getId()));

        if (currentUserId != null) {
            double matchPct = skillMatchingService.calculateMatchPercentage(currentUserId, job);
            response.setMatchPercentage(matchPct);
        }
        return response;
    }

    private Long getUserIdByUsername(String username) {
        return userRepository.findByUsername(username).map(User::getId).orElse(null);
    }
}
