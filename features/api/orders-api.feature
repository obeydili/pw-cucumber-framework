@api @as-trader
Feature: Orders API

Scenario: Create and retrieve an order
    When I create a raw valid order via API
    Then the API response should be 201 Created
    When I retrieve the raw created order via API
    Then the retrieved order details should be correct

Scenario: Create and retrieve an order using typed objects
    When I create a valid order via API
    And I retrieve the valid created order via API
    Then the retrieved order should match the created order

Scenario: Cannot create an order with invalid data
    When I attempt to create an order with invalid data via API
    Then the API response should be 400 Bad Request
    And the API response body should contain the invalid quantity error

  Scenario: Trader cannot approve an order
    Given I have an existing order created via API
    When I attempt to approve the order via API
    Then the API response should be 403 Forbidden
    And the API response body should contain the forbidden error