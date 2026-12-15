@ui @as-trader
Feature: Order Validation

  Background:
    When I navigate to the new order ticket page
    
  Rule: Quantity must be within allowed limits

  Scenario Outline: Prevent orders with invalid quantities
    When I place a limit order with symbol "<symbol>", side "<side>", quantity <quantity>, limitPrice <limitPrice>
    Then the Submit button should be disabled
    Examples: 
      | symbol | side | quantity | limitPrice |
      | ACME   | sell | -1       | 100        |
      | BLUE   | buy  | 1000001  | 60         |

    @wip
    Examples: 
      | symbol | side | quantity | limitPrice |
      | CRSP   | buy  | 0        | 75         |

  Scenario: Place order using a data table
     When I enter the following order details:
      | Symbol      | ACME  |
      | Side        | Buy   |
      | Quantity    | 500   |
      | LimitPrice  | 100   |
    Then the Submit button should be enabled

  Scenario: View validation rules
    Then I should see this disclaimer:
      """
      Whole shares, 1 to 1,000,000.
      Greater than 0, at most 2 decimals.
      """