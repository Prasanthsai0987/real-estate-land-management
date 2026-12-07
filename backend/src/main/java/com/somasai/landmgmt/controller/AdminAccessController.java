package com.somasai.landmgmt.controller;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;

@RestController
@RequestMapping("/api/admin-access")
public class AdminAccessController {

    private final String adminPasskey;

    public AdminAccessController() {
        String envPasskey = System.getenv("ADMIN_PASSKEY");

        if (envPasskey == null || envPasskey.isBlank()) {
            Dotenv dotenv = Dotenv.configure()
                    .ignoreIfMissing()
                    .load();

            envPasskey = dotenv.get("ADMIN_PASSKEY");
        }

        this.adminPasskey = envPasskey;
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verify(
            @RequestBody Map<String, String> request) {

        if (adminPasskey == null || adminPasskey.isBlank()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("message",
                            "Admin passkey is not configured on the server."));
        }

        String supplied = request.get("passkey");

        if (supplied != null &&
                MessageDigest.isEqual(
                        supplied.getBytes(StandardCharsets.UTF_8),
                        adminPasskey.getBytes(StandardCharsets.UTF_8))) {

            return ResponseEntity.ok(
                    Map.of("success", true));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Incorrect passkey."));
    }
}