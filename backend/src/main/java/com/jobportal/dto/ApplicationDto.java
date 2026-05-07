package com.jobportal.dto;

import com.jobportal.model.Application;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

public class ApplicationDto {

    @Data
    public static class ApplyRequest {
        private Long jobId;
        private String coverLetter;
    }

    @Data
    public static class ApplicationResponse {
        private Long id;
        private Long userId;
        private String username;
        private String fullName;
        private Long jobId;
        private String jobTitle;
        private String company;
        private Double matchPercentage;
        private String status;
        private String coverLetter;
        private LocalDateTime appliedAt;
        private List<String> userSkills;
        private List<String> requiredSkills;
    }
}
