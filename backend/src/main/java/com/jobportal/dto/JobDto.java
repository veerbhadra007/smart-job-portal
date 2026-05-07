package com.jobportal.dto;

import com.jobportal.model.Job;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

public class JobDto {

    @Data
    public static class CreateJobRequest {
        @NotBlank(message = "Job title is required")
        private String title;

        @NotBlank(message = "Company name is required")
        private String company;

        private String description;
        private String location;
        private String salaryRange;
        private String jobType;
        private String experienceLevel;

        @NotEmpty(message = "At least one required skill is needed")
        private List<String> requiredSkills;
    }

    @Data
    public static class JobResponse {
        private Long id;
        private String title;
        private String company;
        private String description;
        private String location;
        private String salaryRange;
        private String jobType;
        private String experienceLevel;
        private List<String> requiredSkills;
        private Long postedById;
        private String postedByUsername;
        private boolean active;
        private LocalDateTime createdAt;
        private Integer applicantCount;
        private Double matchPercentage; // For authenticated users
    }
}
