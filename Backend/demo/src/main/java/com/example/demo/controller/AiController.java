package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173") 
public class AiController {

    @Value("${gemini.api.key}")
    private String apiKey;

    @PostMapping("/generate")
    public Map<String, String> generateTaskDetails(@RequestBody Map<String, String> request) {
        String title = request.get("title");
        
        
        String prompt = "You are a task management assistant. The user wants to create a task titled: '" + title + "'. " +
                        "Provide a short 2-sentence description for this task, and a priority (LOW, MEDIUM, or HIGH). " +
                        "Return ONLY a valid JSON object with two exact keys: 'description' and 'priority'. No extra text.";

       String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey;

        // 2. Build the JSON request body that Google's API expects
        RestTemplate restTemplate = new RestTemplate();
        Map<String, Object> textPart = Map.of("text", prompt);
        Map<String, Object> part = Map.of("parts", List.of(textPart));
        Map<String, Object> requestBody = Map.of("contents", List.of(part));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            // 3. Send the message and extract the text from the response
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            
            Map body = response.getBody();
            List candidates = (List) body.get("candidates");
            Map firstCandidate = (Map) candidates.get(0);
            Map content = (Map) firstCandidate.get("content");
            List parts = (List) content.get("parts");
            Map firstPart = (Map) parts.get(0);
            String aiResponseText = (String) firstPart.get("text");
            
            // Send the raw JSON string back to React
            return Map.of("result", aiResponseText);
            
        } catch (Exception e) {
            System.out.println("AI Error: " + e.getMessage());
            return Map.of("error", "Failed to connect to AI.");
        }
    }
}