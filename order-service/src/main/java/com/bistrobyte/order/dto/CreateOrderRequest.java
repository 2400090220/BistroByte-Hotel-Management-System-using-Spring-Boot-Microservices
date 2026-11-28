package com.bistrobyte.order.dto;

import com.bistrobyte.order.entity.OrderType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class CreateOrderRequest {

    @NotNull(message = "Order type is required (DINE_IN, TAKEAWAY, or DELIVERY)")
    private OrderType orderType;

    @NotEmpty(message = "At least one item is required in the order")
    @Valid
    private List<OrderItemRequest> items;

    public CreateOrderRequest() {
    }

    public CreateOrderRequest(OrderType orderType, List<OrderItemRequest> items) {
        this.orderType = orderType;
        this.items = items;
    }

    public OrderType getOrderType() {
        return orderType;
    }

    public void setOrderType(OrderType orderType) {
        this.orderType = orderType;
    }

    public List<OrderItemRequest> getItems() {
        return items;
    }

    public void setItems(List<OrderItemRequest> items) {
        this.items = items;
    }
}
