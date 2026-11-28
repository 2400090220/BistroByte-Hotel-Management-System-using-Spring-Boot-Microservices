package com.bistrobyte.menu.service;

import com.bistrobyte.menu.dto.MenuItemRequest;
import com.bistrobyte.menu.dto.MenuItemResponse;
import com.bistrobyte.menu.entity.AvailabilityStatus;
import com.bistrobyte.menu.entity.MenuItem;
import com.bistrobyte.menu.exception.ResourceNotFoundException;
import com.bistrobyte.menu.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    @Transactional(readOnly = true)
    public List<MenuItemResponse> getAllMenuItems() {
        return menuItemRepository.findAll().stream()
                .map(MenuItemResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MenuItemResponse getMenuItemById(Long id) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + id));
        return MenuItemResponse.fromEntity(item);
    }

    @Transactional
    public MenuItemResponse createMenuItem(MenuItemRequest request) {
        MenuItem item = new MenuItem(
                request.getName(),
                request.getDescription(),
                request.getPrice(),
                request.getAvailabilityStatus()
        );
        MenuItem saved = menuItemRepository.save(item);
        return MenuItemResponse.fromEntity(saved);
    }

    @Transactional
    public MenuItemResponse updateMenuItem(Long id, MenuItemRequest request) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + id));

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setPrice(request.getPrice());
        if (request.getAvailabilityStatus() != null) {
            item.setAvailabilityStatus(request.getAvailabilityStatus());
        }

        MenuItem updated = menuItemRepository.save(item);
        return MenuItemResponse.fromEntity(updated);
    }

    @Transactional
    public void deleteMenuItem(Long id) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + id));
        menuItemRepository.delete(item);
    }

    @Transactional
    public MenuItemResponse updateAvailability(Long id, AvailabilityStatus status) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + id));

        item.setAvailabilityStatus(status);
        MenuItem updated = menuItemRepository.save(item);
        return MenuItemResponse.fromEntity(updated);
    }
}
