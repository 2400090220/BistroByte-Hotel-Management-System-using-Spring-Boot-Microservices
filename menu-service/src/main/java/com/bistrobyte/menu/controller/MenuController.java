package com.bistrobyte.menu.controller;

import com.bistrobyte.menu.dto.AvailabilityUpdateRequest;
import com.bistrobyte.menu.dto.MenuItemRequest;
import com.bistrobyte.menu.dto.MenuItemResponse;
import com.bistrobyte.menu.service.MenuService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public ResponseEntity<List<MenuItemResponse>> getAllMenuItems() {
        List<MenuItemResponse> items = menuService.getAllMenuItems();
        return ResponseEntity.ok(items);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MenuItemResponse> getMenuItemById(@PathVariable("id") Long id) {
        MenuItemResponse item = menuService.getMenuItemById(id);
        return ResponseEntity.ok(item);
    }

    @PostMapping
    public ResponseEntity<MenuItemResponse> createMenuItem(@Valid @RequestBody MenuItemRequest request) {
        MenuItemResponse created = menuService.createMenuItem(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MenuItemResponse> updateMenuItem(
            @PathVariable("id") Long id,
            @Valid @RequestBody MenuItemRequest request
    ) {
        MenuItemResponse updated = menuService.updateMenuItem(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteMenuItem(@PathVariable("id") Long id) {
        menuService.deleteMenuItem(id);
        return ResponseEntity.ok(Collections.singletonMap("message", "Menu item deleted successfully"));
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<MenuItemResponse> updateAvailability(
            @PathVariable("id") Long id,
            @Valid @RequestBody AvailabilityUpdateRequest request
    ) {
        MenuItemResponse updated = menuService.updateAvailability(id, request.getAvailabilityStatus());
        return ResponseEntity.ok(updated);
    }
}
