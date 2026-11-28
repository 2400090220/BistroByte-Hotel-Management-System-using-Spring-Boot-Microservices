package com.bistrobyte.user.config;

import com.bistrobyte.user.entity.Role;
import com.bistrobyte.user.entity.User;
import com.bistrobyte.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUser("Admin", "admin@bistrobyte.com", "admin123", Role.ADMIN);
        seedUser("Kitchen Staff", "staff@bistrobyte.com", "staff123", Role.STAFF);
        seedUser("John Customer", "customer@bistrobyte.com", "customer123", Role.CUSTOMER);
    }

    private void seedUser(String name, String email, String rawPassword, Role role) {
        if (!userRepository.existsByEmail(email)) {
            User user = new User(
                    name,
                    email,
                    passwordEncoder.encode(rawPassword),
                    role
            );
            userRepository.save(user);
            log.info("Default {} user seeded: {}", role, email);
        }
    }
}
