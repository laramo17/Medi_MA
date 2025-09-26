package com.example.mapharmacie.security;

import java.util.Base64;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import java.util.HashMap;
import java.util.Date;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class JwtUtil {
    private static final String SECRET = System.getenv().getOrDefault("JWT_SECRET", "your-256-bit-secret"); // Set JWT_SECRET in production
    private static final long EXPIRATION_MS = 1000 * 60 * 60 * 24; // 24h

    public static String extractEmail(String jwt) {
        try {
            String[] parts = jwt.split("\\.");
            if (parts.length < 2) return null;
            String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]));
            ObjectMapper mapper = new ObjectMapper();
            Map<String, Object> payload = mapper.readValue(payloadJson, Map.class);
            // Try 'email' or 'sub' claim
            if (payload.containsKey("email")) return (String) payload.get("email");
            if (payload.containsKey("sub")) return (String) payload.get("sub");
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    public static String generateToken(String email) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            String headerJson = mapper.writeValueAsString(Map.of("alg", "HS256", "typ", "JWT"));
            String header = Base64.getUrlEncoder().withoutPadding().encodeToString(headerJson.getBytes());
            long now = System.currentTimeMillis();
            long exp = now + EXPIRATION_MS;
            Map<String, Object> payloadMap = new HashMap<>();
            payloadMap.put("email", email);
            payloadMap.put("exp", exp / 1000); // JWT exp is in seconds
            String payloadJson = mapper.writeValueAsString(payloadMap);
            String payload = Base64.getUrlEncoder().withoutPadding().encodeToString(payloadJson.getBytes());
            String signature = hmacSha256(header + "." + payload, SECRET);
            return header + "." + payload + "." + signature;
        } catch (Exception e) {
            return null;
        }
    }

    private static String hmacSha256(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(), "HmacSHA256");
        mac.init(secretKey);
        byte[] hash = mac.doFinal(data.getBytes());
        return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
    }
} 