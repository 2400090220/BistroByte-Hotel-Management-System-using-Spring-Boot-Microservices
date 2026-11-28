package com.bistrobyte.menu.config;

import com.bistrobyte.menu.entity.AvailabilityStatus;
import com.bistrobyte.menu.entity.MenuItem;
import com.bistrobyte.menu.repository.MenuItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final MenuItemRepository menuItemRepository;

    public DataInitializer(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    @Override
    public void run(String... args) {
        if (menuItemRepository.count() == 0) {
            List<MenuItem> items = Arrays.asList(
                    new MenuItem("Chicken Biryani", "Fragrant basmati rice cooked with spiced tender chicken and aromatic herbs", new BigDecimal("280.00"), AvailabilityStatus.AVAILABLE),
                    new MenuItem("Paneer Biryani", "Layered basmati rice flavored with saffron, fresh paneer cubes and warm spices", new BigDecimal("240.00"), AvailabilityStatus.AVAILABLE),
                    new MenuItem("Veg Fried Rice", "Wok-tossed long-grain rice with crisp farm vegetables and oriental seasonings", new BigDecimal("180.00"), AvailabilityStatus.AVAILABLE),
                    new MenuItem("Chicken Fried Rice", "Classic fried rice stir-fried with juicy chicken strips, spring onion and eggs", new BigDecimal("220.00"), AvailabilityStatus.AVAILABLE),
                    new MenuItem("Masala Dosa", "Crispy golden fermented crepe stuffed with savory spiced potato masala", new BigDecimal("120.00"), AvailabilityStatus.AVAILABLE),
                    new MenuItem("Paneer Pizza", "Stone-baked hand-tossed crust topped with spiced paneer tikka, bell peppers and mozzarella", new BigDecimal("320.00"), AvailabilityStatus.AVAILABLE),
                    new MenuItem("French Fries", "Crispy salted potato fries served with creamy dipping sauce", new BigDecimal("110.00"), AvailabilityStatus.UNAVAILABLE),
                    new MenuItem("Coke", "Chilled 330ml can of Coca-Cola", new BigDecimal("40.00"), AvailabilityStatus.AVAILABLE)
            );

            menuItemRepository.saveAll(items);
            log.info("Initialized {} sample menu items with French Fries set to UNAVAILABLE.", items.size());
        }
    }
}
