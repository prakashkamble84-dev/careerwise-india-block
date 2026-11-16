export const APP_CONFIG = {
  "name": "CareerWiseIndiaAI",
  "tagline": "Decide First. Then Spend.",
  "emoji": "🎓",
  "icon": "GraduationCap",
  "defaultTheme": "light",
  "defaultLoginRoute": "/student/login"
};

export const AUTH_PROFILES = [
  {
    "key": "superadmin",
    "name": "SuperAdmin_c",
    "label": "Super Admin",
    "profileSlug": "|e+34llwWEqwOxlxJebD1nO4iFbbkfJbL3eiAE0Vj2Fg=",
    "authPage": {
      "subtitle": "Data verification and platform management",
      "loginTitle": "Super Admin Login",
      "signupTitle": null,
      "loginDescription": "Access the full platform administration and data verification tools.",
      "signupDescription": null
    },
    "redirectAfterAuth": "/admin",
    "hasSignup": false,
    "altLinksLeadIn": "Sign in as a different role",
    "altLinks": [
      {
        "label": "Admin login",
        "href": "/admin/login"
      },
      {
        "label": "Counsellor login",
        "href": "/counsellor/login"
      },
      {
        "label": "Student login",
        "href": "/student/login"
      }
    ]
  },
  {
    "key": "admin",
    "name": "Admin_c",
    "label": "Admin",
    "profileSlug": "|e+34llwWEqwOxlxJebD1nD+yyuGhwXKl/J19Qs79Yu4=",
    "authPage": {
      "subtitle": "Platform administration",
      "loginTitle": "Admin Login",
      "signupTitle": null,
      "loginDescription": "Manage users, content, and platform data.",
      "signupDescription": null
    },
    "redirectAfterAuth": "/admin",
    "hasSignup": false,
    "altLinksLeadIn": "Sign in as a different role",
    "altLinks": [
      {
        "label": "Counsellor login",
        "href": "/counsellor/login"
      },
      {
        "label": "Student login",
        "href": "/student/login"
      }
    ]
  },
  {
    "key": "counsellor",
    "name": "Counsellor_c",
    "label": "Career Counsellor",
    "profileSlug": "|e+34llwWEqwOxlxJebD1nMgDqTB0yOD3F2FWS/XUcL0=",
    "authPage": {
      "subtitle": "Career counsellor portal",
      "loginTitle": "Counsellor Login",
      "signupTitle": "Join as a Counsellor",
      "loginDescription": "Access your student roster and assessment tools.",
      "signupDescription": "Create your counsellor profile and start supporting students."
    },
    "redirectAfterAuth": "/counsellor",
    "hasSignup": true,
    "altLinksLeadIn": "Sign in as a different role",
    "altLinks": [
      {
        "label": "Student login",
        "href": "/student/login"
      },
      {
        "label": "Parent login",
        "href": "/parent/login"
      }
    ]
  },
  {
    "key": "student",
    "name": "Student_c",
    "label": "Student",
    "profileSlug": "|e+34llwWEqwOxlxJebD1nMMOs6IXs/agYRKIGa2WufI=",
    "authPage": {
      "subtitle": "Your career and education planning hub",
      "loginTitle": "Student Login",
      "signupTitle": "Start Your Assessment",
      "loginDescription": "Continue your career exploration journey.",
      "signupDescription": "Create your free account and discover career pathways aligned with your skills and interests."
    },
    "redirectAfterAuth": "/",
    "hasSignup": true,
    "altLinksLeadIn": "Are you a parent or counsellor?",
    "altLinks": [
      {
        "label": "Parent login",
        "href": "/parent/login"
      },
      {
        "label": "Counsellor login",
        "href": "/counsellor/login"
      }
    ]
  },
  {
    "key": "parent",
    "name": "Parent_c",
    "label": "Parent / Guardian",
    "profileSlug": "|e+34llwWEqwOxlxJebD1nP4enl5LsVxgxbq474Wl9hM=",
    "authPage": {
      "subtitle": "Support your child's career planning",
      "loginTitle": "Parent Login",
      "signupTitle": "Create Parent Account",
      "loginDescription": "View your child's assessment progress and education cost planning.",
      "signupDescription": "Link your account to your child's profile and explore education options together."
    },
    "redirectAfterAuth": "/parent",
    "hasSignup": true,
    "altLinksLeadIn": "Are you a student or counsellor?",
    "altLinks": [
      {
        "label": "Student login",
        "href": "/student/login"
      },
      {
        "label": "Counsellor login",
        "href": "/counsellor/login"
      }
    ]
  },
  {
    "key": "school",
    "name": "School_c",
    "label": "School / Institution",
    "profileSlug": "|e+34llwWEqwOxlxJebD1nEJ6fv2BDKVzUTCkn6IzQOM=",
    "authPage": {
      "subtitle": "School career programme dashboard",
      "loginTitle": "School Login",
      "signupTitle": null,
      "loginDescription": "Manage your student batches and career programme tracking.",
      "signupDescription": null
    },
    "redirectAfterAuth": "/school",
    "hasSignup": false,
    "altLinksLeadIn": "Sign in as a different role",
    "altLinks": [
      {
        "label": "Counsellor login",
        "href": "/counsellor/login"
      },
      {
        "label": "Admin login",
        "href": "/admin/login"
      }
    ]
  }
];

export const GENERIC_AUTH = {
  "loginTitle": "Student Login",
  "signupTitle": "Start Your Assessment",
  "loginDescription": "Continue your career exploration journey.",
  "signupDescription": "Create your free account and discover career pathways aligned with your skills and interests.",
  "redirectAfterAuth": "/"
};
