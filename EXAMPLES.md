# Example Code Samples for Testing

## Python Example
```python
def calculate_total(items):
    total = 0
    for item in items:
        total += item['price']
    return total

# Issues: No error handling, assumes 'price' key exists
```

## JavaScript Example
```javascript
function getUserData(userId) {
    const user = database.query("SELECT * FROM users WHERE id = " + userId);
    return user;
}

// Issues: SQL injection vulnerability, no input validation
```

## Go Example
```go
func processData(data string) {
    result := strings.Split(data, ",")
    fmt.Println(result[0])
}

// Issues: No bounds checking, potential panic
```

## Expected Review Output

The bot should identify:
1. **Security Issues** - SQL injection, unsafe operations
2. **Bugs** - Missing error handling, potential crashes
3. **Best Practices** - Input validation, defensive programming
4. **Performance** - Optimization opportunities
5. **Rating** - Overall code quality score (1-10)
