import Role from "./Role.js";
import User from "./User.js";
import YouthProfile from "./YouthProfile.js";

import Category from "./Category.js";
import Destination from "./Destination.js";
import CulturalContent from "./CulturalContent.js";

import Activity from "./Activity.js";
import ActivityRegistration from "./ActivityRegistration.js";

import Product from "./Product.js";
import Service from "./Service.js";

import Review from "./Review.js";
import Favorite from "./Favorite.js";

// =====================================
// 1. ROLE - USER
// Một vai trò có nhiều tài khoản
// =====================================

Role.hasMany(User, {
  foreignKey: "roleId",
  as: "users",
});

User.belongsTo(Role, {
  foreignKey: "roleId",
  as: "role",
});

// =====================================
// 2. USER - YOUTH PROFILE
// Một tài khoản có một hồ sơ thanh niên
// =====================================

User.hasOne(YouthProfile, {
  foreignKey: "userId",
  as: "youthProfile",
});

YouthProfile.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// =====================================
// 3. CATEGORY - DESTINATION
// =====================================

Category.hasMany(Destination, {
  foreignKey: "categoryId",
  as: "destinations",
});

Destination.belongsTo(Category, {
  foreignKey: "categoryId",
  as: "category",
});

// =====================================
// 4. USER - DESTINATION
// =====================================

User.hasMany(Destination, {
  foreignKey: "createdBy",
  as: "createdDestinations",
});

Destination.belongsTo(User, {
  foreignKey: "createdBy",
  as: "creator",
});

// =====================================
// 5. USER - CULTURAL CONTENT
// =====================================

User.hasMany(CulturalContent, {
  foreignKey: "authorId",
  as: "culturalContents",
});

CulturalContent.belongsTo(User, {
  foreignKey: "authorId",
  as: "author",
});

// =====================================
// 6. CATEGORY - CULTURAL CONTENT
// =====================================

Category.hasMany(CulturalContent, {
  foreignKey: "categoryId",
  as: "culturalContents",
});

CulturalContent.belongsTo(Category, {
  foreignKey: "categoryId",
  as: "category",
});

// =====================================
// 7. DESTINATION - CULTURAL CONTENT
// =====================================

Destination.hasMany(CulturalContent, {
  foreignKey: "destinationId",
  as: "culturalContents",
});

CulturalContent.belongsTo(Destination, {
  foreignKey: "destinationId",
  as: "destination",
});

// =====================================
// 8. DESTINATION - ACTIVITY
// =====================================

Destination.hasMany(Activity, {
  foreignKey: "destinationId",
  as: "activities",
});

Activity.belongsTo(Destination, {
  foreignKey: "destinationId",
  as: "destination",
});

// =====================================
// 9. CATEGORY - ACTIVITY
// =====================================

Category.hasMany(Activity, {
  foreignKey: "categoryId",
  as: "activities",
});

Activity.belongsTo(Category, {
  foreignKey: "categoryId",
  as: "category",
});

// =====================================
// 10. USER - ACTIVITY
// Người dùng tổ chức hoạt động
// =====================================

User.hasMany(Activity, {
  foreignKey: "organizerId",
  as: "organizedActivities",
});

Activity.belongsTo(User, {
  foreignKey: "organizerId",
  as: "organizer",
});

// =====================================
// 11. ACTIVITY - REGISTRATION
// =====================================

Activity.hasMany(ActivityRegistration, {
  foreignKey: "activityId",
  as: "registrations",
});

ActivityRegistration.belongsTo(Activity, {
  foreignKey: "activityId",
  as: "activity",
});

// =====================================
// 12. USER - REGISTRATION
// =====================================

User.hasMany(ActivityRegistration, {
  foreignKey: "userId",
  as: "activityRegistrations",
});

ActivityRegistration.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// =====================================
// 13. CATEGORY - PRODUCT
// =====================================

Category.hasMany(Product, {
  foreignKey: "categoryId",
  as: "products",
});

Product.belongsTo(Category, {
  foreignKey: "categoryId",
  as: "category",
});

// =====================================
// 14. USER - PRODUCT
// =====================================

User.hasMany(Product, {
  foreignKey: "sellerId",
  as: "products",
});

Product.belongsTo(User, {
  foreignKey: "sellerId",
  as: "seller",
});

// =====================================
// 15. CATEGORY - SERVICE
// =====================================

Category.hasMany(Service, {
  foreignKey: "categoryId",
  as: "services",
});

Service.belongsTo(Category, {
  foreignKey: "categoryId",
  as: "category",
});

// =====================================
// 16. USER - SERVICE
// =====================================

User.hasMany(Service, {
  foreignKey: "providerId",
  as: "providedServices",
});

Service.belongsTo(User, {
  foreignKey: "providerId",
  as: "provider",
});

// =====================================
// 17. DESTINATION - SERVICE
// =====================================

Destination.hasMany(Service, {
  foreignKey: "destinationId",
  as: "services",
});

Service.belongsTo(Destination, {
  foreignKey: "destinationId",
  as: "destination",
});

// =====================================
// 18. USER - REVIEW
// =====================================

User.hasMany(Review, {
  foreignKey: "userId",
  as: "reviews",
});

Review.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// =====================================
// 19. DESTINATION - REVIEW
// =====================================

Destination.hasMany(Review, {
  foreignKey: "destinationId",
  as: "reviews",
});

Review.belongsTo(Destination, {
  foreignKey: "destinationId",
  as: "destination",
});

// =====================================
// 20. ACTIVITY - REVIEW
// =====================================

Activity.hasMany(Review, {
  foreignKey: "activityId",
  as: "reviews",
});

Review.belongsTo(Activity, {
  foreignKey: "activityId",
  as: "activity",
});

// =====================================
// 21. PRODUCT - REVIEW
// =====================================

Product.hasMany(Review, {
  foreignKey: "productId",
  as: "reviews",
});

Review.belongsTo(Product, {
  foreignKey: "productId",
  as: "product",
});

// =====================================
// 22. SERVICE - REVIEW
// =====================================

Service.hasMany(Review, {
  foreignKey: "serviceId",
  as: "reviews",
});

Review.belongsTo(Service, {
  foreignKey: "serviceId",
  as: "service",
});

// =====================================
// 23. USER - FAVORITE
// =====================================

User.hasMany(Favorite, {
  foreignKey: "userId",
  as: "favorites",
});

Favorite.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// =====================================
// 24. DESTINATION - FAVORITE
// =====================================

Destination.hasMany(Favorite, {
  foreignKey: "destinationId",
  as: "favorites",
});

Favorite.belongsTo(Destination, {
  foreignKey: "destinationId",
  as: "destination",
});

// =====================================
// EXPORT TẤT CẢ MODEL
// =====================================

export {
  Role,
  User,
  YouthProfile,
  Category,
  Destination,
  CulturalContent,
  Activity,
  ActivityRegistration,
  Product,
  Service,
  Review,
  Favorite,
};
