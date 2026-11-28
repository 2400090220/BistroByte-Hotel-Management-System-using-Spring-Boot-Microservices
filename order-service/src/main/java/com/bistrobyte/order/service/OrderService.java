package com.bistrobyte.order.service;

import com.bistrobyte.order.client.MenuServiceClient;
import com.bistrobyte.order.dto.*;
import com.bistrobyte.order.entity.Order;
import com.bistrobyte.order.entity.OrderItem;
import com.bistrobyte.order.entity.OrderStatus;
import com.bistrobyte.order.exception.ItemUnavailableException;
import com.bistrobyte.order.exception.ResourceNotFoundException;
import com.bistrobyte.order.repository.OrderRepository;
import com.bistrobyte.order.security.UserPrincipal;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final MenuServiceClient menuServiceClient;

    public OrderService(OrderRepository orderRepository, MenuServiceClient menuServiceClient) {
        this.orderRepository = orderRepository;
        this.menuServiceClient = menuServiceClient;
    }

    @Transactional
    public OrderResponse createOrder(Long userId, CreateOrderRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("At least one item is required in the order");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        Order order = new Order(userId, BigDecimal.ZERO, request.getOrderType());

        for (OrderItemRequest itemReq : request.getItems()) {
            // Inter-service call to Menu Service via OpenFeign
            MenuItemDto menuItem = menuServiceClient.getMenuItemById(itemReq.getItemId());

            if (menuItem == null) {
                throw new ResourceNotFoundException("Menu item not found with id: " + itemReq.getItemId());
            }

            if (!"AVAILABLE".equalsIgnoreCase(menuItem.getAvailabilityStatus())) {
                throw new ItemUnavailableException("The selected item '" + menuItem.getName() + "' is currently unavailable");
            }

            // Always use current server-side price from Menu Service
            BigDecimal price = menuItem.getPrice();
            BigDecimal subtotal = price.multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            totalAmount = totalAmount.add(subtotal);

            OrderItem orderItem = new OrderItem(
                    menuItem.getItemId(),
                    menuItem.getName(),
                    itemReq.getQuantity(),
                    price,
                    subtotal
            );

            order.addItem(orderItem);
        }

        order.setTotalAmount(totalAmount);
        order.setStatus(OrderStatus.PLACED);

        Order saved = orderRepository.save(order);
        return OrderResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(OrderResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId, UserPrincipal principal) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        boolean isStaffOrAdmin = "STAFF".equalsIgnoreCase(principal.getRole()) || "ADMIN".equalsIgnoreCase(principal.getRole());
        if (!isStaffOrAdmin && !order.getUserId().equals(principal.getUserId())) {
            throw new AccessDeniedException("You do not have permission to view this order");
        }

        return OrderResponse.fromEntity(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(OrderResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        order.setStatus(status);
        Order updated = orderRepository.save(order);
        return OrderResponse.fromEntity(updated);
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId, UserPrincipal principal) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        boolean isStaffOrAdmin = "STAFF".equalsIgnoreCase(principal.getRole()) || "ADMIN".equalsIgnoreCase(principal.getRole());
        if (!isStaffOrAdmin && !order.getUserId().equals(principal.getUserId())) {
            throw new AccessDeniedException("You do not have permission to cancel this order");
        }

        order.setStatus(OrderStatus.CANCELLED);
        Order updated = orderRepository.save(order);
        return OrderResponse.fromEntity(updated);
    }
}
