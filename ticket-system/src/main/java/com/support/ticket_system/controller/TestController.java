package com.support.ticket_system.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
public class TestController {

    @GetMapping("/hello")
    public String sayHello() {
        return "Success! The app is running, connected to Postgres, and Keycloak is protecting the other endpoints!";
    }
}