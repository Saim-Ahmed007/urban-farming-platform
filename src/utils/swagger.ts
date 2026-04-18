import swaggerJsdoc from 'swagger-jsdoc'

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Urban Farming Platform API',
      version: '1.0.0',
      description: 'API documentation for the Interactive Urban Farming Platform'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string', enum: ['ADMIN', 'VENDOR', 'CUSTOMER'] },
            status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'] },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        VendorProfile: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            userId: { type: 'string' },
            farmName: { type: 'string' },
            farmLocation: { type: 'string' },
            certificationStatus: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] }
          }
        },
        Produce: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            vendorId: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number' },
            category: { type: 'string' },
            certificationStatus: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] },
            availableQuantity: { type: 'number' }
          }
        },
        RentalSpace: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            vendorId: { type: 'string' },
            location: { type: 'string' },
            size: { type: 'number' },
            price: { type: 'number' },
            availability: { type: 'string', enum: ['AVAILABLE', 'RENTED', 'UNAVAILABLE'] }
          }
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            userId: { type: 'string' },
            produceId: { type: 'string' },
            vendorId: { type: 'string' },
            status: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'DELIVERED'] },
            orderDate: { type: 'string', format: 'date-time' }
          }
        },
        CommunityPost: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            userId: { type: 'string' },
            postContent: { type: 'string' },
            postDate: { type: 'string', format: 'date-time' }
          }
        },
        SustainabilityCert: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            vendorId: { type: 'string' },
            certifyingAgency: { type: 'string' },
            certificationDate: { type: 'string', format: 'date-time' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string' }
          }
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' }
          }
        }
      }
    },
    security: [{ bearerAuth: [] }],
    paths: {
      // AUTH
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password'],
                  properties: {
                    name: { type: 'string', example: 'John Doe' },
                    email: { type: 'string', example: 'john@example.com' },
                    password: { type: 'string', example: 'password123' },
                    role: { type: 'string', enum: ['ADMIN', 'VENDOR', 'CUSTOMER'], example: 'CUSTOMER' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'User registered successfully' },
            400: { description: 'Missing required fields or email already exists' }
          }
        }
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login user',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', example: 'john@example.com' },
                    password: { type: 'string', example: 'password123' }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: 'Login successful' },
            401: { description: 'Invalid credentials' }
          }
        }
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Get current user',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Current user data' },
            401: { description: 'Unauthorized' }
          }
        }
      },
      // VENDORS
      '/api/vendors': {
        get: {
          tags: ['Vendors'],
          summary: 'Get all vendors (Admin only)',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'List of all vendors' },
            403: { description: 'Access denied' }
          }
        }
      },
      '/api/vendors/profile': {
        post: {
          tags: ['Vendors'],
          summary: 'Create vendor profile',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['farmName', 'farmLocation'],
                  properties: {
                    farmName: { type: 'string', example: 'Green Valley Farm' },
                    farmLocation: { type: 'string', example: 'Dhaka, Bangladesh' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Vendor profile created' },
            400: { description: 'Profile already exists' }
          }
        }
      },
      '/api/vendors/profile/me': {
        get: {
          tags: ['Vendors'],
          summary: 'Get own vendor profile',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Vendor profile data' },
            404: { description: 'Vendor profile not found' }
          }
        },
        put: {
          tags: ['Vendors'],
          summary: 'Update own vendor profile',
          security: [{ bearerAuth: [] }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    farmName: { type: 'string' },
                    farmLocation: { type: 'string' }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: 'Vendor profile updated' }
          }
        }
      },
      '/api/vendors/{id}': {
        get: {
          tags: ['Vendors'],
          summary: 'Get vendor by ID (Public)',
          security: [],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Vendor data' },
            404: { description: 'Vendor not found' }
          }
        }
      },
      '/api/vendors/{id}/status': {
        patch: {
          tags: ['Vendors'],
          summary: 'Update vendor certification status (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    certificationStatus: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: 'Status updated' }
          }
        }
      },
      // PRODUCE
      '/api/produce': {
        get: {
          tags: ['Produce'],
          summary: 'Get all approved produce (Public)',
          security: [],
          parameters: [
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'minPrice', in: 'query', schema: { type: 'number' } },
            { name: 'maxPrice', in: 'query', schema: { type: 'number' } }
          ],
          responses: { 200: { description: 'List of produce' } }
        },
        post: {
          tags: ['Produce'],
          summary: 'Create produce (Vendor only)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'price', 'category'],
                  properties: {
                    name: { type: 'string', example: 'Organic Tomatoes' },
                    description: { type: 'string' },
                    price: { type: 'number', example: 5.99 },
                    category: { type: 'string', example: 'Vegetables' },
                    availableQuantity: { type: 'number', example: 100 }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Produce created' },
            403: { description: 'Vendor not approved' }
          }
        }
      },
      '/api/produce/{id}': {
        get: {
          tags: ['Produce'],
          summary: 'Get produce by ID (Public)',
          security: [],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Produce data' }, 404: { description: 'Not found' } }
        },
        put: {
          tags: ['Produce'],
          summary: 'Update produce (Vendor only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Produce updated' } }
        },
        delete: {
          tags: ['Produce'],
          summary: 'Delete produce (Vendor only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Produce deleted' } }
        }
      },
      // RENTALS
      '/api/rentals': {
        get: {
          tags: ['Rentals'],
          summary: 'Get all available rental spaces (Public)',
          security: [],
          parameters: [
            { name: 'location', in: 'query', schema: { type: 'string' } },
            { name: 'minPrice', in: 'query', schema: { type: 'number' } },
            { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
            { name: 'minSize', in: 'query', schema: { type: 'number' } },
            { name: 'maxSize', in: 'query', schema: { type: 'number' } }
          ],
          responses: { 200: { description: 'List of rental spaces' } }
        },
        post: {
          tags: ['Rentals'],
          summary: 'Create rental space (Vendor only)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['location', 'size', 'price'],
                  properties: {
                    location: { type: 'string', example: 'Dhaka, Bangladesh' },
                    size: { type: 'number', example: 100 },
                    price: { type: 'number', example: 50 }
                  }
                }
              }
            }
          },
          responses: { 201: { description: 'Rental space created' } }
        }
      },
      '/api/rentals/{id}/rent': {
        patch: {
          tags: ['Rentals'],
          summary: 'Rent a space (Customer only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Space rented successfully' },
            400: { description: 'Space not available' }
          }
        }
      },
      // ORDERS
      '/api/orders': {
        get: {
          tags: ['Orders'],
          summary: 'Get all orders (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'DELIVERED'] } }
          ],
          responses: { 200: { description: 'List of orders' } }
        },
        post: {
          tags: ['Orders'],
          summary: 'Create order (Customer only)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['produceId'],
                  properties: {
                    produceId: { type: 'string', example: 'uuid-here' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Order created' },
            400: { description: 'Out of stock or not approved' }
          }
        }
      },
      '/api/orders/{id}/cancel': {
        patch: {
          tags: ['Orders'],
          summary: 'Cancel order (Customer only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Order cancelled' } }
        }
      },
      '/api/orders/{id}/status': {
        patch: {
          tags: ['Orders'],
          summary: 'Update order status (Vendor only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', enum: ['CONFIRMED', 'DELIVERED', 'CANCELLED'] }
                  }
                }
              }
            }
          },
          responses: { 200: { description: 'Order status updated' } }
        }
      },
      // COMMUNITY
      '/api/community': {
        get: {
          tags: ['Community'],
          summary: 'Get all posts (Public)',
          security: [],
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' } }
          ],
          responses: { 200: { description: 'List of posts' } }
        },
        post: {
          tags: ['Community'],
          summary: 'Create post (Authenticated)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['postContent'],
                  properties: {
                    postContent: { type: 'string', example: 'Tips for growing tomatoes...' }
                  }
                }
              }
            }
          },
          responses: { 201: { description: 'Post created' } }
        }
      },
      '/api/community/{id}': {
        get: {
          tags: ['Community'],
          summary: 'Get post by ID (Public)',
          security: [],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Post data' }, 404: { description: 'Not found' } }
        },
        put: {
          tags: ['Community'],
          summary: 'Update post (Authenticated)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Post updated' } }
        },
        delete: {
          tags: ['Community'],
          summary: 'Delete post (Authenticated/Admin)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Post deleted' } }
        }
      },
      // CERTIFICATIONS
      '/api/certifications': {
        get: {
          tags: ['Certifications'],
          summary: 'Get all certifications (Admin only)',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'List of certifications' } }
        },
        post: {
          tags: ['Certifications'],
          summary: 'Submit certification (Vendor only)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['certifyingAgency', 'certificationDate'],
                  properties: {
                    certifyingAgency: { type: 'string', example: 'Organic Cert Agency' },
                    certificationDate: { type: 'string', format: 'date', example: '2024-01-01' }
                  }
                }
              }
            }
          },
          responses: { 201: { description: 'Certification submitted' } }
        }
      },
      '/api/certifications/{id}/approve': {
        patch: {
          tags: ['Certifications'],
          summary: 'Approve or reject certification (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    certificationStatus: { type: 'string', enum: ['APPROVED', 'REJECTED', 'PENDING'] }
                  }
                }
              }
            }
          },
          responses: { 200: { description: 'Certification status updated' } }
        }
      }
    }
  },
  apis: []
}

export const swaggerSpec = swaggerJsdoc(options)