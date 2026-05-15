package com.jobportal.dto;

import com.jobportal.model.Skill;
import lombok.Data;
import java.util.List;

public class UserDto {

    @Data
    public static class UserProfileResponse {
        private Long id;
        private String username;
        private String email;
        private String fullName;
        private String phone;
        private String location;
        private String bio;
        private String role;
        private String resumePath;
        private String github;
        private String linkedin;
        private String avatarUrl;
        private List<SkillDto> skills;
        private long applicationCount;
    }

    @Data
    public static class SkillDto {
        private Long id;
        private String skillName;
        private String level;
    }

    @Data
    public static class UpdateProfileRequest {
        private String email;
        private String fullName;
        private String phone;
        private String location;
        private String bio;
        private String github;
        private String linkedin;
        private String avatarUrl;
    }

    @Data
    public static class AddSkillRequest {
        private String skillName;
        private String level;
    }
}
