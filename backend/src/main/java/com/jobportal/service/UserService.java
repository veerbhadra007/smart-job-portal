package com.jobportal.service;

import com.jobportal.dto.UserDto;
import com.jobportal.model.Skill;
import com.jobportal.model.User;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.SkillRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public UserDto.UserProfileResponse getProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToProfileResponse(user);
    }

    @Transactional
    public UserDto.UserProfileResponse updateProfile(String username, UserDto.UpdateProfileRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getEmail() != null && !request.getEmail().equalsIgnoreCase(user.getEmail())) {
            if (userRepository.findByEmail(request.getEmail()).isPresent()) {
                throw new RuntimeException("Email is already taken");
            }
            user.setEmail(request.getEmail());
        }
        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getLocation() != null) user.setLocation(request.getLocation());
        if (request.getBio() != null) user.setBio(request.getBio());
        if (request.getGithub() != null) user.setGithub(request.getGithub());
        if (request.getLinkedin() != null) user.setLinkedin(request.getLinkedin());
        if (request.getAvatarUrl() != null) user.setAvatarUrl(request.getAvatarUrl());

        user = userRepository.save(user);
        return mapToProfileResponse(user);
    }

    @Transactional
    public UserDto.SkillDto addSkill(String username, UserDto.AddSkillRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Skill.SkillLevel level = Skill.SkillLevel.INTERMEDIATE;
        if (request.getLevel() != null) {
            try { level = Skill.SkillLevel.valueOf(request.getLevel().toUpperCase()); } catch (Exception ignored) {}
        }

        Skill skill = Skill.builder()
                .user(user)
                .skillName(request.getSkillName())
                .level(level)
                .build();

        skill = skillRepository.save(skill);

        UserDto.SkillDto dto = new UserDto.SkillDto();
        dto.setId(skill.getId());
        dto.setSkillName(skill.getSkillName());
        dto.setLevel(skill.getLevel().name());
        return dto;
    }

    @Transactional
    public void deleteSkill(Long skillId, String username) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new RuntimeException("Skill not found"));
        if (!skill.getUser().getUsername().equals(username)) {
            throw new RuntimeException("Not authorized");
        }
        skillRepository.delete(skill);
    }

    @Transactional
    public String uploadResume(String username, MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new RuntimeException("File is empty");
        }
        if (!file.getContentType().equals("application/pdf")) {
            throw new RuntimeException("Only PDF files are accepted");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String fileName = username + "_" + UUID.randomUUID() + ".pdf";
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        user.setResumePath("/uploads/resumes/" + fileName);
        userRepository.save(user);

        return user.getResumePath();
    }

    private UserDto.UserProfileResponse mapToProfileResponse(User user) {
        UserDto.UserProfileResponse response = new UserDto.UserProfileResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setPhone(user.getPhone());
        response.setLocation(user.getLocation());
        response.setBio(user.getBio());
        response.setRole(user.getRole().name());
        response.setResumePath(user.getResumePath());
        response.setGithub(user.getGithub());
        response.setLinkedin(user.getLinkedin());
        response.setAvatarUrl(user.getAvatarUrl());
        response.setApplicationCount(applicationRepository.countByUserId(user.getId()));

        List<Skill> skills = skillRepository.findByUserId(user.getId());
        response.setSkills(skills.stream().map(s -> {
            UserDto.SkillDto dto = new UserDto.SkillDto();
            dto.setId(s.getId());
            dto.setSkillName(s.getSkillName());
            dto.setLevel(s.getLevel().name());
            return dto;
        }).collect(Collectors.toList()));

        return response;
    }
}
