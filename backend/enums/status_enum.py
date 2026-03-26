from enum import Enum

class HttpStatusEnum(int, Enum):
    """Standardized HTTP Status Codes."""
    OK = 200
    CREATED = 201
    ACCEPTED = 226
    NO_CONTENT = 204
    BAD_REQUEST = 400
    UNAUTHORIZED = 401
    FORBIDDEN = 403
    NOT_FOUND = 404
    INTERNAL_SERVER_ERROR = 500

class ErrorCodeEnum(str, Enum):
    """Application specific error codes."""
    AUTH_FAILED = "AUTH_001"
    USER_EXISTS = "USER_001"
    INVALID_TOKEN = "TOKEN_001"
    DB_CONNECTION_FAILED = "DB_001"
    PREDICTION_FAILED = "AI_001"
