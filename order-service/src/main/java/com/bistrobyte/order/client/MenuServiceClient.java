package com.bistrobyte.order.client;

import com.bistrobyte.order.dto.MenuItemDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "MENU-SERVICE")
public interface MenuServiceClient {

    @GetMapping("/api/menu/{id}")
    MenuItemDto getMenuItemById(@PathVariable("id") Long id);
}
