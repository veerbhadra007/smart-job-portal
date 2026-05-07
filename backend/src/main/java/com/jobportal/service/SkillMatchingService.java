package com.jobportal.service;

import com.jobportal.model.Job;
import com.jobportal.model.Skill;
import com.jobportal.repository.SkillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Core skill matching algorithm service.
 * Formula: matchPercentage = (matchingSkills / totalRequiredSkills) * 100
 */
@Service
public class SkillMatchingService {

    @Autowired
    private SkillRepository skillRepository;

    /**
     * Calculate match percentage between user skills and job required skills.
     * @param userId The user's ID
     * @param job The job to match against
     * @return percentage (0.0 to 100.0)
     */
    public double calculateMatchPercentage(Long userId, Job job) {
        if (job.getRequiredSkills() == null || job.getRequiredSkills().isEmpty()) {
            return 100.0;
        }

        List<Skill> userSkills = skillRepository.findByUserId(userId);
        if (userSkills.isEmpty()) {
            return 0.0;
        }

        Set<String> userSkillNames = userSkills.stream()
                .map(skill -> skill.getSkillName().toLowerCase().trim())
                .collect(Collectors.toSet());

        List<String> requiredSkills = job.getRequiredSkills();
        long matchingCount = requiredSkills.stream()
                .filter(reqSkill -> userSkillNames.contains(reqSkill.toLowerCase().trim()))
                .count();

        double matchPercentage = ((double) matchingCount / requiredSkills.size()) * 100.0;
        return Math.round(matchPercentage * 10.0) / 10.0; // Round to 1 decimal
    }

    /**
     * Calculate match percentage given explicit skill lists (no DB lookup needed).
     */
    public double calculateMatchPercentage(List<String> userSkillNames, List<String> requiredSkills) {
        if (requiredSkills == null || requiredSkills.isEmpty()) {
            return 100.0;
        }
        if (userSkillNames == null || userSkillNames.isEmpty()) {
            return 0.0;
        }

        Set<String> normalizedUserSkills = userSkillNames.stream()
                .map(s -> s.toLowerCase().trim())
                .collect(Collectors.toSet());

        long matchingCount = requiredSkills.stream()
                .filter(reqSkill -> normalizedUserSkills.contains(reqSkill.toLowerCase().trim()))
                .count();

        double matchPercentage = ((double) matchingCount / requiredSkills.size()) * 100.0;
        return Math.round(matchPercentage * 10.0) / 10.0;
    }

    /**
     * Get the list of matching skills between user and job.
     */
    public List<String> getMatchingSkills(Long userId, Job job) {
        List<Skill> userSkills = skillRepository.findByUserId(userId);
        Set<String> userSkillNames = userSkills.stream()
                .map(skill -> skill.getSkillName().toLowerCase().trim())
                .collect(Collectors.toSet());

        return job.getRequiredSkills().stream()
                .filter(reqSkill -> userSkillNames.contains(reqSkill.toLowerCase().trim()))
                .collect(Collectors.toList());
    }

    /**
     * Get the list of missing skills between user and job.
     */
    public List<String> getMissingSkills(Long userId, Job job) {
        List<Skill> userSkills = skillRepository.findByUserId(userId);
        Set<String> userSkillNames = userSkills.stream()
                .map(skill -> skill.getSkillName().toLowerCase().trim())
                .collect(Collectors.toSet());

        return job.getRequiredSkills().stream()
                .filter(reqSkill -> !userSkillNames.contains(reqSkill.toLowerCase().trim()))
                .collect(Collectors.toList());
    }
}
