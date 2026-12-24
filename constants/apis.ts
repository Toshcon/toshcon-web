export const APIS = {
  client: {
    auth: { login: "/api/auth/login" },
    careerAction: (id: string, action: "resume" | "apply") => `/api/careers/${id}/${action}`,
  },
  server: {
    pageSeo: "/api/v1/page-seo",
    careers: "/api/v1/catalog/careers",
    careerAction: (id: string, action: "resume" | "apply") => `/api/v1/catalog/careers/${id}/${action}`,
    auth: {
      login: "/api/v1/auth/login",
      refresh: "/api/v1/auth/refresh",
      logout: "/api/v1/auth/logout",
      forgotPassword: "/api/v1/auth/forgot-password",
      resetPassword: "/api/v1/auth/reset-password",
      signup: "/api/v1/auth/signup",
      confirm: "/api/v1/auth/confirm",
      resend: "/api/v1/auth/resend",
      me: "/api/v1/auth/me",
      onboarding: "/api/v1/auth/onboarding",
    },
  },
} as const;
