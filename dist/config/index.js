// config/status.ts
// HTTP Status Codes
export const STATUS = {
    SUCCESS: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
};
// Generic Messages
export const MESSAGES = {
    SUCCESS: "Success",
    SERVER_ERROR: "Server Error",
    NOT_FOUND: "Resource not found",
    UNAUTHORIZED: "Unauthorized",
    FORBIDDEN: "Forbidden",
    INVALID_OBJECT_ID: "Invalid ObjectId",
};
// Entities
export const ENTITY = {
    USER: "User",
    PROPERTY: "Property",
    INQUIRY: "Inquiry",
    REVIEW: "Review",
    WISHLIST: "Wishlist",
    OTP: "OTP",
};
// CRUD Actions
export const ACTIONS = {
    CREATE: "created",
    UPDATE: "updated",
    DELETE: "deleted",
    FETCH: "fetched",
};
// Action Verbs (optional, useful for logs)
export const ACTION_VERBS = {
    CREATE: "create",
    UPDATE: "update",
    DELETE: "delete",
    FETCH: "fetch",
};
// Generic Entity Messages
export const ENTITY_MESSAGES = {
    // Users
    USER_REGISTERED: "User registered successfully",
    USER_LOGGED_IN: "User logged in successfully",
    USER_LOGGED_OUT: "User logged out successfully",
    USER_ALREADY_EXISTS: "User already exists with this email",
    USER_NOT_FOUND: "User not found",
    USER_INVALID_ID: "Invalid user ID",
    USER_FETCHED: "User fetched successfully",
    USER_UPDATED: "User updated successfully",
    USER_DELETED: "User deleted successfully",
    USER_UNAUTHORIZED: "User is not authorized",
    USER_FORBIDDEN: "User does not have permission",
    INVALID_EMAIL_OR_PASSWORD: "Invalid email or password",
    EMAIL_VERIFIED: "Email verified successfully",
    PASSWORD_RESET_SENT: "Password reset email sent",
    PASSWORD_RESET_SUCCESS: "Password reset successfully",
    PASSWORD_RESET_FAILED: "Failed to send password reset email",
    USER_EMAIL_NOT_FOUND: "User email not found",
    OTP_SENT: "OTP sent to email",
    OTP_FAILED: "Failed to send OTP",
    OTP_NOT_FOUND_OR_EXPIRED: "OTP not found or expired",
    OTP_INVALID: "Invalid OTP",
    EMAIL_IS_REQUIRED: "Email is required",
    PASSWORD_RESET_EMAIL_SENT: "Reset password email sent successfully",
    PASSWORD_UPDATE_SUCCESS: "Password updated successfully",
    INVALID_OR_EXPIRED_TOKEN: "Invalid or expired token",
    INVALID_TOKEN_FORMAT: "Invalid token format",
    EMAIL_TOKEN_PASSWORD_REQUIRED: "Email, token, and password are required",
    VALIDATION_ERROR: "Validation Error",
    UNAUTHORIZED_ACCESS: "Unauthorized access to getUserProfile",
    USER_EMAIL_NOT_FOUND_IN_SEND_EMAIL_OTP: "User email not found in sendEmailOtp",
    FAILED_TO_SEND_EMAIL_OTP: "Failed to send OTP email to user",
    OTP_SENT_TO: "OTP sent successfully to",
    UNAUTHORIZED_ACCESS_TO_VERIFY_EMAIL: "Unauthorized access to verifyEmail",
    OTP_NOT_FOUND_OR_EXPIRED_FOR_USER: "OTP not found or expired for user",
    OTP_INVALID_FOR_USER: "Invalid OTP for user",
    AVAILABILITY_FETCHED: "Availability fetched successfully",
    // Property
    PROPERTY_CREATED: "Property created successfully",
    PROPERTY_UPDATED: "Property updated successfully",
    PROPERTY_DELETED: "Property deleted successfully",
    PROPERTY_NOT_FOUND: "Property not found",
    PROPERTY_FETCHED: "Property fetched successfully",
    PROPERTY_INVALID_ID: "Invalid property ID",
    FAILED_TO_SEND_INQUIRY: "Failed to send inquiry",
    ALL_IDS_ARE_REQUIRED: "All IDs are required",
    INVALID_OBJECTID: "Invalid ObjectId",
    MESSAGE_CONTENT_IS_REQUIRED: "Message content is required",
    INVALID_IDS: "Invalid IDs",
    ONLY_OWNERS_OR_ADMINS_CAN_ADD_PROPERTIES: "Only owners or admins can add properties",
    PROPERTY_IMAGE_REQUIRED: "Property image is required",
    ID_AND_ACTIVE_ARE_REQUIRED: "id and active are required",
    // Favorite
    PROPERTY_ADDED_TO_FAVORITES: "Property added to favorites",
    PROPERTY_REMOVED_FROM_FAVORITES: "Property removed from favorites",
    USER_FAVORITES_FETCHED: "User favorites fetched successfully",
    USER_NOT_FOUND_WITH_ID: "User not found with ID",
    // Service
    SERVICE_CREATED: "Service created successfully",
    SERVICE_NOT_FOUND: "Service not found",
    SERVICE_FETCHED: "Service fetched successfully",
    SERVICE_BOOKED: "Service booked successfully",
    SERVICE_INVALID_ID: "Invalid service ID",
    ALL_SERVICES_FETCHED: "All services fetched",
    INVALID_DATA: "Invalid data provided",
    REQUESTED_TIME_SLOT_NOT_AVAILABLE: "Requested time slot not available",
    AVAILABILITY_UPDATED: "Availability updated successfully",
    AVAILABILITY_MUST_BE_ARRAY: "Availability must be an array of time slots",
    INVALID_AVAILABILITY_FORMAT: "Invalid availability format",
    // Service Review
    SERVICE_REVIEW_ADDED: "Review added successfully",
    SERVICE_REVIEW_NOT_FOUND: "Review not found",
    SERVICE_REVIEW_DELETED: "Review deleted successfully",
    ALL_SERVICE_REVIEWS_FETCHED: "All reviews fetched successfully",
    SERVICE_REVIEWS_NOT_FOUND: "No reviews found for this service provider",
    SERVICE_REVIEWS_FETCHED: "Reviews fetched successfully",
    SERVICE_PROVIDER_ID_IS_REQUIRED: "Service provider ID is required",
    POPULAR_SERVICES_FETCHED: "Popular services fetched successfully",
    // Inquiry
    INQUIRY_SENT: "Inquiry sent successfully",
    INQUIRY_NOT_FOUND: "Inquiry not found",
    INQUIRY_UPDATED: "Inquiry updated successfully",
    INQUIRY_DELETED: "Inquiry deleted successfully",
    INQUIRY_FETCHED: "Inquiry fetched successfully",
    // Wishlist
    WISHLIST_ADDED: "Property added to wishlist",
    WISHLIST_REMOVED: "Property removed from wishlist",
    PROPERTY_ID_IS_REQUIRED: "Property ID is required",
    INVALID_PROPERTY_ID: "Invalid property ID",
    PROPERTY_ALREADY_IN_WISHLIST: "Property already in wishlist",
    NO_WISHLISTED_PROPERTIES_FOUND: "No wishlisted properties found",
    INVALID_WISHLIST_ID: "Invalid wishlist ID",
    PROPERTY_NOT_FOUND_IN_WISHLIST: "Property not found in your wishlist",
    PROVIDE_PROPERTY_OR_WISHLIST_ID: "Provide propertyId (user) or wishlistId (admin)",
    WISHLIST_FETCHED: "Wishlist fetched successfully",
    // Review
    REVIEW_ADDED: "Review added successfully",
    REVIEW_NOT_FOUND: "Review not found",
    REVIEW_DELETED: "Review deleted successfully",
    REVIEW_UPDATED: "Review updated successfully",
    REVIEW_FETCHED: "Review fetched successfully",
    // OTP
    // OTP_SENT: "OTP sent successfully",
    OTP_VERIFIED: "OTP verified successfully",
    OTP_EXPIRED: "OTP has expired",
    // OTP_INVALID: "OTP is invalid",
};
// Validation Messages (for Joi or other validators)
export const VALIDATION_MESSAGES = {
    REQUIRED: "This field is required",
    INVALID_EMAIL: "Email is invalid",
    PASSWORD_PATTERN: "Password must contain at least one letter and one number",
    MIN_LENGTH: (field, min) => `${field} must be at least ${min} characters`,
    MAX_LENGTH: (field, max) => `${field} cannot exceed ${max} characters`,
    MIN_NUMBER: (field, min) => `${field} must be at least ${min}`,
    MAX_NUMBER: (field, max) => `${field} cannot exceed ${max}`,
};
// Authorization / Auth Messages
export const AUTH_MESSAGES = {
    UNAUTHORIZED: "You are not authorized",
    FORBIDDEN: "You do not have permission to perform this action",
    TOKEN_EXPIRED: "Token has expired",
    INVALID_TOKEN: "Token is invalid",
};
// Generic CRUD Messages (dynamic)
export const CRUD_MESSAGES = {
    CREATED: (entity) => `${entity} created successfully`,
    UPDATED: (entity) => `${entity} updated successfully`,
    DELETED: (entity) => `${entity} deleted successfully`,
    NOT_FOUND: (entity) => `${entity} not found`,
};
// Optional: action-specific messages
export const ACTION_MESSAGES = {
    WISHLIST_ADD: "Property added to wishlist",
    WISHLIST_REMOVE: "Property removed from wishlist",
    REVIEW_ADD: "Review added successfully",
    INQUIRY_SENT: "Inquiry sent successfully",
};
//# sourceMappingURL=index.js.map