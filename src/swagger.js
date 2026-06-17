const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Cyber Store API',
      version: '1.0.0',
      description: "Cyber Store e-commerce loyihasining barcha API'lari to'plami",
    },
    servers: [{ url: 'http://localhost:4000' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    // Barcha yo'nalishlar (Routes) shu yerda joylashadi
    paths: {
      // ==========================================
      // 1. AUTH (Avtorizatsiya)
      // ==========================================
      '/api/auth/register': {
        post: { summary: "Ro'yxatdan o'tish", tags: ['Auth'], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } } } } } }, responses: { 201: { description: "Muvaffaqiyatli" } } }
      },
      '/api/auth/verify': {
        post: { summary: "Kodni tasdiqlash", tags: ['Auth'], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, otp: { type: 'string' } } } } } }, responses: { 200: { description: "Tasdiqlandi" } } }
      },
      '/api/auth/login': {
        post: { summary: "Tizimga kirish (Login)", tags: ['Auth'], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } } } } } }, responses: { 200: { description: "Token qaytarildi" } } }
      },
      '/api/auth/forgot-password': {
        post: { summary: "Parolni unutdim", tags: ['Auth'], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' } } } } } }, responses: { 200: { description: "Kod yuborildi" } } }
      },
      '/api/auth/reset-password': {
        post: { summary: "Yangi parol o'rnatish", tags: ['Auth'], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, otp: { type: 'string' }, newPassword: { type: 'string' } } } } } }, responses: { 200: { description: "Parol tiklandi" } } }
      },
      '/api/auth/refresh': {
        post: { summary: "Tokenni yangilash", tags: ['Auth'], responses: { 200: { description: "Yangi Access Token" } } }
      },
      '/api/auth/logout': {
        post: { summary: "Tizimdan chiqish", tags: ['Auth'], responses: { 200: { description: "Logout" } } }
      },

      // ==========================================
      // 2. USERS (Foydalanuvchilar)
      // ==========================================
      '/api/users/all': {
        get: { summary: "Barcha foydalanuvchilarni ko'rish", tags: ['Users'], security: [{ bearerAuth: [] }], responses: { 200: { description: "Ro'yxat" } } }
      },
      '/api/users/role/{id}': {
        patch: { summary: "Foydalanuvchi rolini o'zgartirish (Admin)", tags: ['Users'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { role: { type: 'string' } } } } } }, responses: { 200: { description: "Rol yangilandi" } } }
      },
      '/api/users/delete/{id}': {
        delete: { summary: "Foydalanuvchini o'chirish", tags: ['Users'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: "O'chirildi" } } }
      },

      // ==========================================
      // 3. CATEGORY (Kategoriyalar)
      // ==========================================
      '/api/category/add': {
        post: { summary: "Kategoriya qo'shish", tags: ['Category'], security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' } } } } } }, responses: { 201: { description: "Yaratildi" } } }
      },
      '/api/category/all': {
        get: { summary: "Barcha kategoriyalar", tags: ['Category'], responses: { 200: { description: "Ro'yxat" } } }
      },
      '/api/category/edit/{id}': {
        patch: { summary: "Kategoriyani tahrirlash", tags: ['Category'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' } } } } } }, responses: { 200: { description: "Tahrirlandi" } } }
      },
      '/api/category/delete/{id}': {
        delete: { summary: "Kategoriyani o'chirish", tags: ['Category'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: "O'chirildi" } } }
      },

      // ==========================================
      // 4. PRODUCT (Mahsulotlar)
      // ==========================================
      '/api/product/all': {
        get: { summary: "Barcha mahsulotlar", tags: ['Product'], responses: { 200: { description: "Ro'yxat" } } }
      },
      '/api/product/{id}': {
        get: { summary: "Bitta mahsulot tafsiloti", tags: ['Product'], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: "Topildi" } } }
      },
      '/api/product/create': {
        post: { summary: "Mahsulot qo'shish", tags: ['Product'], security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: { name: { type: 'string' }, description: { type: 'string' }, price: { type: 'number' }, stock: { type: 'number' }, categoryId: { type: 'string' }, image: { type: 'string', format: 'binary' } } } } } }, responses: { 201: { description: "Yaratildi" } } }
      },
      '/api/product/update/{id}': {
        put: { summary: "Mahsulotni tahrirlash", tags: ['Product'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: "Tahrirlandi" } } }
      },
      '/api/product/delete/{id}': {
        delete: { summary: "Mahsulotni o'chirish", tags: ['Product'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: "O'chirildi" } } }
      },

      // ==========================================
      // 5. CART (Savatcha)
      // ==========================================
      '/api/cart/add': {
        post: { summary: "Savatchaga qo'shish", tags: ['Cart'], security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { productId: { type: 'string' }, quantity: { type: 'number' } } } } } }, responses: { 200: { description: "Qo'shildi" } } }
      },
      '/api/cart/my-cart': {
        get: { summary: "Mening savatcham", tags: ['Cart'], security: [{ bearerAuth: [] }], responses: { 200: { description: "Ro'yxat" } } }
      },
      '/api/cart/update/{id}': {
        put: { summary: "Miqdorni o'zgartirish", tags: ['Cart'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { quantity: { type: 'number' } } } } } }, responses: { 200: { description: "Yangilandi" } } }
      },
      '/api/cart/remove/{id}': {
        delete: { summary: "Savatchadan o'chirish", tags: ['Cart'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: "O'chirildi" } } }
      },

      // ==========================================
      // 6. ADDRESS (Manzillar)
      // ==========================================
      '/api/address/add': {
        post: { summary: "Manzil qo'shish", tags: ['Address'], security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { region: { type: 'string' }, city: { type: 'string' }, street: { type: 'string' } } } } } }, responses: { 201: { description: "Yaratildi" } } }
      },
      '/api/address/my-addresses': {
        get: { summary: "Mening manzillarim", tags: ['Address'], security: [{ bearerAuth: [] }], responses: { 200: { description: "Ro'yxat" } } }
      },
      '/api/address/delete/{id}': {
        delete: { summary: "Manzilni o'chirish", tags: ['Address'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: "O'chirildi" } } }
      },

      // ==========================================
      // 7. SHIPPING (Yetkazib berish)
      // ==========================================
      '/api/shipping/create': {
        post: { summary: "Yetkazish xizmatini qo'shish", tags: ['Shipping'], security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, price: { type: 'number' } } } } } }, responses: { 201: { description: "Yaratildi" } } }
      },
      '/api/shipping/all': {
        get: { summary: "Barcha xizmatlar", tags: ['Shipping'], responses: { 200: { description: "Ro'yxat" } } }
      },

      // ==========================================
      // 8. ORDER (Buyurtmalar)
      // ==========================================
      '/api/order/create': {
        post: { summary: "Buyurtma berish", tags: ['Order'], security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { addressId: { type: 'string' }, shippingMethodId: { type: 'string' } } } } } }, responses: { 201: { description: "Qabul qilindi" } } }
      },
      '/api/order/my-orders': {
        get: { summary: "Mening buyurtmalarim", tags: ['Order'], security: [{ bearerAuth: [] }], responses: { 200: { description: "Ro'yxat" } } }
      },
      '/api/order/all': {
        get: { summary: "Barcha mijozlar buyurtmalari (Admin)", tags: ['Order'], security: [{ bearerAuth: [] }], responses: { 200: { description: "Ro'yxat" } } }
      },
      '/api/order/update/{id}': {
        patch: { summary: "Buyurtma statusini o'zgartirish (Admin)", tags: ['Order'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string' } } } } } }, responses: { 200: { description: "Yangilandi" } } }
      },
      '/api/order/{id}': {
        get: { summary: "Buyurtma tafsiloti", tags: ['Order'], security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: "Tafsilotlar" } } }
      }
    }
  },
  apis: [], 
};

module.exports = swaggerJsdoc(options);