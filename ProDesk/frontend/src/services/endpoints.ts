const API_ENDPOINTS = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    me: "/auth/me",
  },

  profile: {
    me: "/profile/me",
    changePassword: "/profile/change-password",
  },

  artist: {
    dashboard: "/artist/dashboard",
  },

  producer: {
    dashboard: "/producer/dashboard",
  },

  beats: {
    list: "/beats",
    my: "/beats/my",
    details: (beatId: string) => `/beats/${beatId}`,
    publish: (beatId: string) => `/beats/${beatId}/publish`,
    unpublish: (beatId: string) => `/beats/${beatId}/unpublish`,
  },

  cart: {
    base: "/cart",
    items: "/cart/items",
    item: (itemId: string) => `/cart/items/${itemId}`,
  },

  orders: {
    create: "/orders",
  },

  payments: {
    complete: (paymentId: string) => `/payments/${paymentId}/complete`,
    fail: (paymentId: string) => `/payments/${paymentId}/fail`,
  },
  downloads: {
    purchased: "/downloads/purchased",
    beat: (orderItemId: string) => `/downloads/${orderItemId}`,
    customOrder: (customOrderId: string) =>
      `/downloads/custom-orders/${customOrderId}`,
  },
  customOrders: {
    base: "/custom-orders",
    my: "/custom-orders/my",
    propose: (orderId: string) => `/custom-orders/${orderId}/propose`,
    deliver: (orderId: string) => `/custom-orders/${orderId}/deliver`,
    retryPayment: (orderId: string) =>
      `/custom-orders/${orderId}/retry-payment`,
    complete: (orderId: string) => `/custom-orders/${orderId}/complete`,
  },
  featuredProducers: {
    list: "/featured-producers",
  },
  metadata: {
    genres: "/metadata/genres",
    subgenres: "/metadata/subgenres",
    moods: "/metadata/moods",
    licenses: "/metadata/licenses",
  },
  publish: (beatId: string) => `/beats/${beatId}/publish`,

  unpublish: (beatId: string) => `/beats/${beatId}/unpublish`,
  reviews: {
    byBeat: (beatId: string) => `/reviews/beat/${beatId}`,
    my: "/reviews/my-reviews",
    create: (beatId: string) => `/reviews/beat/${beatId}`,
    update: (reviewId: string) => `/reviews/${reviewId}`,
    delete: (reviewId: string) => `/reviews/${reviewId}`,
    producer: "/reviews/producer",
    report: (reviewId: string) => `/reviews/${reviewId}/report`,
  },
  favorites: {
    list: "/favorites",
    check: (beatId: string) => `/favorites/check/${beatId}`,
    add: (beatId: string) => `/favorites/${beatId}`,
    remove: (beatId: string) => `/favorites/${beatId}`,
  },
  admin: {
    dashboard: "/admin/dashboard",
    users: "/admin/users",
    beats: "/admin/beats",
    updateUserStatus: (userId: string) => `/admin/users/${userId}/status`,

    reports: "/admin/reports",
    updateReportStatus: (reportId: string) => `/admin/reports/${reportId}`,
  },
};

export default API_ENDPOINTS;
