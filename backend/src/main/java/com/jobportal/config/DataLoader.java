package com.jobportal.config;

import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (jobRepository.count() == 0) {
            // Create an employer user if none exists
            User employer = userRepository.findByUsername("employer")
                    .orElseGet(() -> userRepository.save(User.builder()
                            .username("employer")
                            .email("employer@jobportal.com")
                            .password(passwordEncoder.encode("password"))
                            .fullName("Main Employer")
                            .role(User.Role.EMPLOYER)
                            .build()));

            // Add Git/GitHub Jobs
            jobRepository.save(Job.builder()
                    .title("DevOps Engineer (Git/CI/CD)")
                    .company("TechFlow Systems")
                    .description("We are looking for a DevOps engineer who is an expert in Git version control and GitHub Actions. You will be responsible for managing our repositories and automation pipelines.")
                    .location("Remote")
                    .salaryRange("80k - 120k")
                    .requiredSkills(List.of("Git", "GitHub", "GitHub Actions", "Docker", "Linux"))
                    .postedBy(employer)
                    .build());

            // Add REST API Jobs
            jobRepository.save(Job.builder()
                    .title("Backend Developer (REST APIs)")
                    .company("ApiGenix")
                    .description("Join our team to build high-performance RESTful APIs using Spring Boot and Node.js. Knowledge of API documentation (Swagger/OpenAPI) and security (JWT) is required.")
                    .location("Bangalore, India")
                    .salaryRange("100k - 150k")
                    .requiredSkills(List.of("REST API", "Java", "Spring Boot", "JSON", "JWT"))
                    .postedBy(employer)
                    .build());

            // Add HTML/CSS Jobs
            jobRepository.save(Job.builder()
                    .title("Frontend Developer (HTML/CSS/React)")
                    .company("PixelPerfect UI")
                    .description("We need a frontend developer who can turn complex designs into beautiful, responsive web pages. Expertise in HTML5, CSS3, and modern frameworks is essential.")
                    .location("Mumbai, India")
                    .salaryRange("60k - 90k")
                    .jobType(Job.JobType.FULL_TIME)
                    .requiredSkills(List.of("HTML", "CSS", "React", "JavaScript", "Responsive Design"))
                    .postedBy(employer)
                    .build());
            
            System.out.println("Sample jobs have been successfully added to the database.");
        }
    }
}
