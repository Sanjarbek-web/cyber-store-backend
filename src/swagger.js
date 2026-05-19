const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Cyber Store API",
      version: "1.0.0",
      description: "Cyber Store e-commerce loyihasining API dokumentatsiyasi",
    },

    servers: [
      {
        url: "http://localhost:4000/api",
        description: "Local API server",
      },
    ],

    tags: [
      { name: "Auth", description: "Ro'yxatdan o'tish, login, OTP, refresh token" },
      { name: "Users", description: "Foydalanuvchilarni boshqarish" },
      { name: "Category", description: "Kategoriyalar" },
      { name: "Product", description: "Mahsulotlar" },
      { name: "Cart", description: "Savatcha" },
      { name: "Address", description: "Manzillar" },
      { name: "Shipping", description: "Yetkazib berish usullari" },
      { name: "Order", description: "Buyurtmalar" },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Access token kiriting. Masalan: Bearer eyJhbGciOi...",
        },
      },

      schemas: {
        RegisterRequest: {
          type: "object",
          required: ["firstname", "lastname", "email", "password"],
          properties: {
            firstname: {
              type: "string",
              example: "Sanjar",
            },
            lastname: {
              type: "string",
              example: "Turdiyev",
            },
            email: {
              type: "string",
              format: "email",
              example: "sanjar@gmail.com",
            },
            password: {
              type: "string",
              minLength: 6,
              example: "123456",
            },
          },
        },

        VerifyRequest: {
          type: "object",
          required: ["email", "otp"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "sanjar@gmail.com",
            },
            otp: {
              type: "string",
              example: "123456",
            },
          },
        },

        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "sanjar@gmail.com",
            },
            password: {
              type: "string",
              example: "123456",
            },
          },
        },

        ForgotPasswordRequest: {
          type: "object",
          required: ["email"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "sanjar@gmail.com",
            },
          },
        },

        ResetPasswordRequest: {
          type: "object",
          required: ["email", "otp", "newPassword"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "sanjar@gmail.com",
            },
            otp: {
              type: "string",
              example: "123456",
            },
            newPassword: {
              type: "string",
              minLength: 6,
              example: "newpassword123",
            },
          },
        },

        CategoryRequest: {
          type: "object",
          required: ["name"],
          properties: {
            name: {
              type: "string",
              example: "Smartphones",
            },
            description: {
              type: "string",
              example: "Telefonlar kategoriyasi",
            },
          },
        },

        ProductCreateRequest: {
          type: "object",
          required: ["name", "price", "categoryId"],
          properties: {
            name: {
              type: "string",
              example: "Apple iPhone 14 Pro Max",
            },
            description: {
              type: "string",
              example: "Apple iPhone 14 Pro Max 128GB Deep Purple",
            },
            price: {
              type: "number",
              example: 1399,
            },
            stock: {
              type: "number",
              example: 10,
            },
            categoryId: {
              type: "string",
              example: "category-uuid-here",
            },
            image: {
              type: "string",
              format: "binary",
            },
          },
        },

        ProductUpdateRequest: {
          type: "object",
          properties: {
            name: {
              type: "string",
              example: "Apple iPhone 14 Pro Max",
            },
            description: {
              type: "string",
              example: "Updated description",
            },
            price: {
              type: "number",
              example: 1299,
            },
            stock: {
              type: "number",
              example: 15,
            },
            categoryId: {
              type: "string",
              example: "category-uuid-here",
            },
          },
        },

        CartAddRequest: {
          type: "object",
          required: ["productId"],
          properties: {
            productId: {
              type: "string",
              example: "product-uuid-here",
            },
            quantity: {
              type: "number",
              example: 1,
            },
          },
        },

        CartUpdateRequest: {
          type: "object",
          required: ["quantity"],
          properties: {
            quantity: {
              type: "number",
              minimum: 1,
              example: 2,
            },
          },
        },

        AddressRequest: {
          type: "object",
          required: ["region", "city", "street"],
          properties: {
            region: {
              type: "string",
              example: "Toshkent",
            },
            city: {
              type: "string",
              example: "Toshkent shahri",
            },
            street: {
              type: "string",
              example: "Amir Temur ko'chasi 15-uy",
            },
            phone: {
              type: "string",
              example: "+998901234567",
            },
          },
        },

        ShippingRequest: {
          type: "object",
          required: ["name", "price"],
          properties: {
            name: {
              type: "string",
              example: "Express delivery",
            },
            price: {
              type: "number",
              example: 30000,
            },
            duration: {
              type: "string",
              example: "1-2 kun",
            },
          },
        },

        OrderCreateRequest: {
          type: "object",
          required: ["addressId", "shippingMethodId"],
          properties: {
            addressId: {
              type: "string",
              example: "address-uuid-here",
            },
            shippingMethodId: {
              type: "string",
              example: "shipping-uuid-here",
            },
          },
        },

        OrderStatusRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: ["pending", "paid", "cancelled", "delivered"],
              example: "delivered",
            },
          },
        },

        RoleUpdateRequest: {
          type: "object",
          required: ["role"],
          properties: {
            role: {
              type: "string",
              enum: ["user", "admin"],
              example: "admin",
            },
          },
        },

        ErrorResponse: {
          type: "object",
          properties: {
            message: {
              type: "string",
              example: "Xatolik yuz berdi",
            },
            status: {
              type: "number",
              example: 400,
            },
          },
        },
      },
    },

    paths: {
      // ================= AUTH =================

      "/auth/register": {
        post: {
          summary: "Ro'yxatdan o'tish",
          tags: ["Auth"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/RegisterRequest",
                },
              },
            },
          },
          responses: {
            201: {
              description: "User muvaffaqiyatli ro'yxatdan o'tdi. OTP emailga yuboriladi.",
            },
            400: {
              description: "Validation error yoki user mavjud",
            },
          },
        },
      },

      "/auth/verify": {
        post: {
          summary: "OTP kodni tasdiqlash",
          tags: ["Auth"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/VerifyRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "User muvaffaqiyatli tasdiqlandi",
            },
            400: {
              description: "OTP noto'g'ri yoki muddati tugagan",
            },
            404: {
              description: "User topilmadi",
            },
          },
        },
      },

      "/auth/login": {
        post: {
          summary: "Login qilish",
          tags: ["Auth"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/LoginRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Login muvaffaqiyatli. Access token qaytadi, refresh token cookiega yoziladi.",
            },
            400: {
              description: "Email yoki password noto'g'ri",
            },
            403: {
              description: "User hali OTP orqali tasdiqlanmagan",
            },
            404: {
              description: "User topilmadi",
            },
          },
        },
      },

      "/auth/forgot-password": {
        post: {
          summary: "Parolni tiklash uchun OTP yuborish",
          tags: ["Auth"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ForgotPasswordRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Parolni tiklash kodi emailga yuborildi",
            },
            404: {
              description: "Email topilmadi",
            },
          },
        },
      },

      "/auth/reset-password": {
        post: {
          summary: "Yangi parol o'rnatish",
          tags: ["Auth"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ResetPasswordRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Parol muvaffaqiyatli yangilandi",
            },
            400: {
              description: "OTP noto'g'ri yoki muddati tugagan",
            },
            404: {
              description: "User topilmadi",
            },
          },
        },
      },

      "/auth/refresh": {
        post: {
          summary: "Access tokenni refresh token orqali yangilash",
          tags: ["Auth"],
          description: "Refresh token cookie orqali olinadi: refresh_token",
          responses: {
            200: {
              description: "Yangi access token qaytdi",
            },
            403: {
              description: "Refresh token topilmadi yoki yaroqsiz",
            },
          },
        },
      },

      "/auth/logout": {
        post: {
          summary: "Tizimdan chiqish",
          tags: ["Auth"],
          description: "Cookie ichidagi refresh token tozalanadi",
          responses: {
            200: {
              description: "Logout muvaffaqiyatli",
            },
          },
        },
      },

      // ================= USERS =================

      "/users/all": {
        get: {
          summary: "Barcha foydalanuvchilarni olish",
          tags: ["Users"],
          responses: {
            200: {
              description: "Foydalanuvchilar ro'yxati",
            },
          },
        },
      },

      "/users/role/{id}": {
        patch: {
          summary: "Foydalanuvchi rolini o'zgartirish",
          tags: ["Users"],
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "User ID",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/RoleUpdateRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "User roli yangilandi",
            },
            400: {
              description: "Role noto'g'ri",
            },
            404: {
              description: "User topilmadi",
            },
          },
        },
      },

      "/users/delete/{id}": {
        delete: {
          summary: "Foydalanuvchini o'chirish",
          tags: ["Users"],
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "User ID",
            },
          ],
          responses: {
            200: {
              description: "User o'chirildi",
            },
            403: {
              description: "Bosh adminni o'chirish taqiqlanadi",
            },
            404: {
              description: "User topilmadi",
            },
          },
        },
      },

      // ================= CATEGORY =================

      "/category/add": {
        post: {
          summary: "Kategoriya qo'shish",
          tags: ["Category"],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/CategoryRequest",
                },
              },
            },
          },
          responses: {
            201: {
              description: "Kategoriya yaratildi",
            },
            400: {
              description: "Validation error yoki kategoriya mavjud",
            },
          },
        },
      },

      "/category/all": {
        get: {
          summary: "Barcha kategoriyalarni olish",
          tags: ["Category"],
          responses: {
            200: {
              description: "Kategoriyalar ro'yxati",
            },
          },
        },
      },

      "/category/edit/{id}": {
        patch: {
          summary: "Kategoriyani tahrirlash",
          tags: ["Category"],
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Category ID",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/CategoryRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Kategoriya tahrirlandi",
            },
            404: {
              description: "Kategoriya topilmadi",
            },
          },
        },
      },

      "/category/delete/{id}": {
        delete: {
          summary: "Kategoriyani o'chirish",
          tags: ["Category"],
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Category ID",
            },
          ],
          responses: {
            200: {
              description: "Kategoriya o'chirildi",
            },
            404: {
              description: "Kategoriya topilmadi",
            },
          },
        },
      },

      // ================= PRODUCT =================

      "/product/all": {
        get: {
          summary: "Barcha mahsulotlarni olish",
          tags: ["Product"],
          responses: {
            200: {
              description: "Mahsulotlar ro'yxati",
            },
          },
        },
      },

      "/product/{id}": {
        get: {
          summary: "Bitta mahsulotni olish",
          tags: ["Product"],
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Product ID",
            },
          ],
          responses: {
            200: {
              description: "Mahsulot topildi",
            },
            404: {
              description: "Mahsulot topilmadi",
            },
          },
        },
      },

      "/product/create": {
        post: {
          summary: "Mahsulot qo'shish",
          tags: ["Product"],
          security: [{ bearerAuth: [] }],
          description: "Faqat admin. Image upload uchun multipart/form-data ishlatiladi.",
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  $ref: "#/components/schemas/ProductCreateRequest",
                },
              },
            },
          },
          responses: {
            201: {
              description: "Mahsulot yaratildi",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            403: {
              description: "Admin emas",
            },
            404: {
              description: "Kategoriya topilmadi",
            },
          },
        },
      },

      "/product/update/{id}": {
        put: {
          summary: "Mahsulotni tahrirlash",
          tags: ["Product"],
          security: [{ bearerAuth: [] }],
          description: "Faqat admin.",
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Product ID",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ProductUpdateRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Mahsulot yangilandi",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            403: {
              description: "Admin emas",
            },
            404: {
              description: "Mahsulot yoki kategoriya topilmadi",
            },
          },
        },
      },

      "/product/delete/{id}": {
        delete: {
          summary: "Mahsulotni o'chirish",
          tags: ["Product"],
          security: [{ bearerAuth: [] }],
          description: "Faqat admin.",
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Product ID",
            },
          ],
          responses: {
            200: {
              description: "Mahsulot o'chirildi",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            403: {
              description: "Admin emas",
            },
            404: {
              description: "Mahsulot topilmadi",
            },
          },
        },
      },

      // ================= CART =================

      "/cart/add": {
        post: {
          summary: "Mahsulotni savatchaga qo'shish",
          tags: ["Cart"],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/CartAddRequest",
                },
              },
            },
          },
          responses: {
            201: {
              description: "Mahsulot savatchaga qo'shildi",
            },
            200: {
              description: "Mahsulot savatchada bor edi, quantity oshirildi",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            404: {
              description: "Mahsulot topilmadi",
            },
          },
        },
      },

      "/cart/my-cart": {
        get: {
          summary: "Mening savatcham",
          tags: ["Cart"],
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Savatcha ro'yxati",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
          },
        },
      },

      "/cart/update/{id}": {
        put: {
          summary: "Savatchadagi mahsulot quantity qiymatini o'zgartirish",
          tags: ["Cart"],
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Cart item ID",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/CartUpdateRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Quantity yangilandi",
            },
            400: {
              description: "Quantity kamida 1 bo'lishi kerak",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            404: {
              description: "Cart item topilmadi",
            },
          },
        },
      },

      "/cart/remove/{id}": {
        delete: {
          summary: "Savatchadan mahsulotni o'chirish",
          tags: ["Cart"],
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Cart item ID",
            },
          ],
          responses: {
            200: {
              description: "Mahsulot savatchadan o'chirildi",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            404: {
              description: "Cart item topilmadi",
            },
          },
        },
      },

      // ================= ADDRESS =================

      "/address/add": {
        post: {
          summary: "Manzil qo'shish",
          tags: ["Address"],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/AddressRequest",
                },
              },
            },
          },
          responses: {
            201: {
              description: "Manzil qo'shildi",
            },
            400: {
              description: "Validation error",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
          },
        },
      },

      "/address/my-addresses": {
        get: {
          summary: "Mening manzillarim",
          tags: ["Address"],
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Manzillar ro'yxati",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
          },
        },
      },

      "/address/delete/{id}": {
        delete: {
          summary: "Manzilni o'chirish",
          tags: ["Address"],
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Address ID",
            },
          ],
          responses: {
            200: {
              description: "Manzil o'chirildi",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            404: {
              description: "Manzil topilmadi",
            },
          },
        },
      },

      // ================= SHIPPING =================

      "/shipping/create": {
        post: {
          summary: "Yetkazib berish usulini qo'shish",
          tags: ["Shipping"],
          security: [{ bearerAuth: [] }],
          description: "Faqat admin.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ShippingRequest",
                },
              },
            },
          },
          responses: {
            201: {
              description: "Yetkazib berish usuli yaratildi",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            403: {
              description: "Admin emas",
            },
          },
        },
      },

      "/shipping/all": {
        get: {
          summary: "Barcha yetkazib berish usullarini olish",
          tags: ["Shipping"],
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Yetkazib berish usullari ro'yxati",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
          },
        },
      },

      // ================= ORDER =================

      "/order/create": {
        post: {
          summary: "Buyurtma yaratish",
          tags: ["Order"],
          security: [{ bearerAuth: [] }],
          description: "Cart ichidagi mahsulotlar asosida order yaratadi va cartni tozalaydi.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/OrderCreateRequest",
                },
              },
            },
          },
          responses: {
            201: {
              description: "Buyurtma yaratildi",
            },
            400: {
              description: "Cart bo'sh yoki validation error",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            404: {
              description: "Address, shipping yoki product topilmadi",
            },
          },
        },
      },

      "/order/my-orders": {
        get: {
          summary: "Mening buyurtmalarim",
          tags: ["Order"],
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "User buyurtmalari ro'yxati",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
          },
        },
      },

      "/order/all": {
        get: {
          summary: "Barcha buyurtmalarni olish",
          tags: ["Order"],
          security: [{ bearerAuth: [] }],
          description: "Faqat admin.",
          responses: {
            200: {
              description: "Barcha buyurtmalar ro'yxati",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            403: {
              description: "Admin emas",
            },
          },
        },
      },

      "/order/update/{id}": {
        patch: {
          summary: "Buyurtma statusini o'zgartirish",
          tags: ["Order"],
          security: [{ bearerAuth: [] }],
          description: "Faqat admin.",
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Order ID",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/OrderStatusRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Order status yangilandi",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            403: {
              description: "Admin emas",
            },
            404: {
              description: "Order topilmadi",
            },
          },
        },
      },

      "/order/{id}": {
        get: {
          summary: "Bitta buyurtma tafsilotlarini olish",
          tags: ["Order"],
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: {
                type: "string",
              },
              description: "Order ID",
            },
          ],
          responses: {
            200: {
              description: "Order tafsilotlari",
            },
            401: {
              description: "Token yo'q yoki yaroqsiz",
            },
            404: {
              description: "Order topilmadi",
            },
          },
        },
      },
    },
  },

  apis: [],
};

module.exports = swaggerJsdoc(options);