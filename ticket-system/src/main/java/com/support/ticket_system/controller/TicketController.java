package com.support.ticket_system.controller;

import com.support.ticket_system.model.Ticket;
import com.support.ticket_system.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    @Autowired
    private TicketRepository ticketRepository;

    // ONLY EMPLOYEES CAN CREATE TICKETS
        @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<Ticket> createTicket(@RequestBody Ticket ticket, @AuthenticationPrincipal Jwt jwt) {
        // Extract the username from the Keycloak JWT token
        String username = jwt.getClaimAsString("preferred_username");
        ticket.setRequestedBy(username);
        
        Ticket savedTicket = ticketRepository.save(ticket);
        return ResponseEntity.ok(savedTicket);
    }

    // ANY AUTHENTICATED USER CAN VIEW TICKETS (We will restrict this later)
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public Iterable<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }
    // IT STAFF AND ADMIN CAN UPDATE TICKET STATUS
@PutMapping("/{id}/status")
@PreAuthorize("hasRole('IT_STAFF') or hasRole('ADMIN_STAFF')")
public ResponseEntity<Ticket> updateTicketStatus(
        @PathVariable Long id, 
        @RequestBody Map<String, String> statusUpdate) {
    
    // Find the ticket
    Ticket ticket = ticketRepository.findById(id).orElse(null);
    
    // If ticket doesn't exist, return 404
    if (ticket == null) {
        return ResponseEntity.notFound().build();
    }
    
    // Get the new status from the request
    String newStatus = statusUpdate.get("status");
    
    // Validate the status is one of the allowed values
    if (!newStatus.equals("PENDING") && 
        !newStatus.equals("APPROVED") && 
        !newStatus.equals("REJECTED") && 
        !newStatus.equals("COMPLETED")) {
        return ResponseEntity.badRequest().build();
    }
    
    // Update and save
    ticket.setStatus(newStatus);
    Ticket updatedTicket = ticketRepository.save(ticket);
    
    return ResponseEntity.ok(updatedTicket);
    }
    
}