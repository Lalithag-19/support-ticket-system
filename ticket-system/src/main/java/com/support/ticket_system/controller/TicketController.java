package com.support.ticket_system.controller;

import com.support.ticket_system.model.Ticket;
import com.support.ticket_system.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    @Autowired
    private TicketRepository ticketRepository;

    // ONLY EMPLOYEES CAN CREATE TICKETS
    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE')")
    public Ticket createTicket(@RequestBody Ticket ticket) {
        return ticketRepository.save(ticket);
    }

    // ANY AUTHENTICATED USER CAN VIEW TICKETS (We will restrict this later)
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public Iterable<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }
}