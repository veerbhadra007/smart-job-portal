package com.jobportal.controller;

import com.jobportal.dto.JobDto;
import com.jobportal.service.JobService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
public class JobController {

    @Autowired
    private JobService jobService;
    
    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> getTotalJobCount() {
        return ResponseEntity.ok(Map.of("count", jobService.getTotalJobCount()));
    }

    @GetMapping("/count-by-skill")
    public ResponseEntity<Map<String, Long>> getJobCountBySkill(@RequestParam String skill) {
        return ResponseEntity.ok(Map.of("count", jobService.getJobCountBySkill(skill)));
    }

    @GetMapping
    public ResponseEntity<List<JobDto.JobResponse>> getAllJobs(Authentication authentication) {
        String username = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(jobService.getAllJobs(username));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getJobById(@PathVariable Long id, Authentication authentication) {
        try {
            String username = authentication != null ? authentication.getName() : null;
            return ResponseEntity.ok(jobService.getJobById(id, username));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<JobDto.JobResponse>> searchJobs(
            @RequestParam String keyword,
            Authentication authentication) {
        String username = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(jobService.searchJobs(keyword, username));
    }

    @GetMapping("/matching")
    public ResponseEntity<?> getMatchingJobs(Authentication authentication) {
        try {
            return ResponseEntity.ok(jobService.getMatchingJobs(authentication.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createJob(
            @Valid @RequestBody JobDto.CreateJobRequest request,
            Authentication authentication) {
        try {
            JobDto.JobResponse response = jobService.createJob(request, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteJob(@PathVariable Long id, Authentication authentication) {
        try {
            jobService.deleteJob(id, authentication.getName());
            return ResponseEntity.ok(Map.of("message", "Job deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
