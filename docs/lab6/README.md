# Lab 6: TDD, BDD & Refactoring

## Task A1: coverage

Fifth test (covers line 26, dropping a course that is not registered):

```python
def test_cannot_drop_unregistered_course():
    s = Student("2023001")
    with pytest.raises(RegistrationError):
        s.drop("SET312")
```

Command: `python -m pytest --cov=registration --cov-report=term-missing`
(screenshot of the 100% report goes in this folder: `coverage_100.png`)

**Does 100% coverage prove the code is correct?**
No. It only proves every line was executed by the tests, not that the tests check the right behaviour or that the rules themselves are right.

## Task B1: drop scenario

```gherkin
Scenario: Drop a registered course
  Given the student is registered for "SET312" worth 3 hours
  When the student drops "SET312"
  Then the student has 0 registered hours
```

New step (the other two steps already existed, so nothing is duplicated):

```python
@when('the student drops "{code}"')
def step_drop(context, code):
    context.student.drop(code)
```

## Task C1: smells table (legacy_invoice.py)

| Smell | Where | Principle it breaks |
|---|---|---|
| Long if/elif chain on `kind` | inside the loop, plus a second `if` after the loop | OCP: a new student type means editing this function in two places |
| Magic numbers (1200, 0.5, 2000, 5000) | fee lines and the international service fee | Readability: nobody knows what the numbers mean or where else they are used |
| One function does four jobs: calculates, formats the text, writes a file, prints | whole body of `make_invoice` | SRP: four reasons to change |
| File opened without `with` and hard-wired to the disk | `open(...)` / `f.close()` | DIP: depends on the disk, not on "something with write()"; file stays open if `write` fails; cannot be tested without writing files |
| Fee calculated per course although only total hours matter | the `for code in student.courses` loop | Duplication: the same rule repeated for every course |
| Unknown `kind` silently gives 0 EGP | no `else` branch | Hidden failure: a typo produces a valid-looking invoice |

## Task C2: SiblingPolicy (25% off the regular fee)

Test first (one new row in the parametrized characterization test, 6 hours x 1200 x 0.75 = 5400):

```python
("sibling", 5400),
```

Then the code, with `make_invoice` untouched:

```python
class SiblingPolicy:
    DISCOUNT = 0.25

    def fee(self, hours):
        return RegularPolicy().fee(hours) * (1 - self.DISCOUNT)

POLICIES = {..., "sibling": SiblingPolicy()}
```

## Part D: team project scenarios

Story (from the Browse & Search Books epic; replace with your own team story if different):
**As a buyer, I want to search for textbooks by title or ISBN, so that I can quickly find the book my course needs.**

```gherkin
Feature: Search for textbooks

  Background:
    Given the marketplace has a listing "Clean Code" with ISBN "9780132350884"

  Scenario: Find a book by title (happy path)
    When the buyer searches for "Clean Code"
    Then the results include "Clean Code"

  Scenario: No matching book (refused / error)
    When the buyer searches for "Quantum Basket Weaving"
    Then the results are empty
    And the buyer sees the message "No textbooks found"

  Scenario Outline: Search by different inputs (edge / outline)
    When the buyer searches for "<query>"
    Then the number of results is <count>

    Examples:
      | query         | count |
      | 9780132350884 | 1     |
      | clean code    | 1     |
      | 123           | 0     |
```
