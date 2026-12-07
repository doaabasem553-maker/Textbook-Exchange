Feature: Student book reservations
  As a student, I want to reserve an available book so I can arrange a campus handoff.

  Scenario: Reserve an available book
    Given a student is signed in and a book is available
    When the student reserves the book
    Then the book has one pending reservation
    And the reservation expires 48 hours later

  Scenario: Prevent duplicate active reservations
    Given a book already has a pending reservation
    When another student tries to reserve the book
    Then the second reservation is rejected

  Scenario: Expire an unconfirmed reservation
    Given a pending reservation is more than 48 hours old
    When its expiry is processed
    Then the reservation is expired
    And the book becomes available again

  Scenario: Prevent reservation of sold books
    Given a book is sold
    When a student tries to reserve it
    Then the reservation is rejected

  Scenario: Prevent reservation of removed books
    Given a book is removed by its owner or a moderator
    When a student tries to reserve it
    Then the reservation is rejected

  Scenario: Protect listing ownership
    Given a listing belongs to another student
    When a student tries to edit it
    Then the edit is rejected
