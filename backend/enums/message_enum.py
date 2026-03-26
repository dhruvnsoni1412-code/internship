from enum import Enum

class MessageEnum(str, Enum):
    """Standardized messages for the application."""
    LOGIN_SUCCESS = "Login successful"
    REGISTER_SUCCESS = "Registration successful"
    LOGOUT_SUCCESS = "Logout successful"
    REFRESH_SUCCESS = "Tokens refreshed"
    USER_PROFILE_FETCHED = "User profile fetched"
    VALIDATION_ERROR = "Validation error occurred"
    INTERNAL_SERVER_ERROR = "An internal server error occurred"
    UNAUTHORIZED = "Unauthorized access"
    FORBIDDEN = "Access forbidden"
    NOT_FOUND = "Resource not found"
