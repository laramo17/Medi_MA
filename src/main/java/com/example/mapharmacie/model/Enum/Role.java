package com.example.mapharmacie.model.Enum;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum Role {
    admin,
    pharmacien,
    assistant;

    @JsonValue
    public String getValue() {
        return this.name();
    }

    @JsonCreator
    public static Role fromString(String text) {
        if (text == null) {
            return null;
        }
        
        // Try exact match first
        for (Role role : Role.values()) {
            if (role.name().equals(text)) {
                return role;
            }
        }
        
        // Try case-insensitive match
        for (Role role : Role.values()) {
            if (role.name().equalsIgnoreCase(text)) {
                return role;
            }
        }
        
        throw new IllegalArgumentException("No constant with text " + text + " found");
    }
}