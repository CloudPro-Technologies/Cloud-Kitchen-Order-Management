# Cloud Kitchen Order Management

Single-kitchen order-management application built with Node.js, Express, server-rendered pages, and vanilla browser JavaScript.

## Initial structure

```text
.
├── docs/                     # Decisions, API notes, and deployment notes
├── public/                   # Browser-accessible static files
│   ├── css/                  # Stylesheets
│   ├── images/               # UI and menu images
│   └── js/                   # Client-side interaction scripts
├── src/
│   ├── config/               # App and deployment configuration
│   ├── controllers/          # Request handlers for pages and actions
│   ├── data/                 # Temporary seed/in-memory data (not persistent on Vercel)
│   ├── middleware/           # Error, validation, and request middleware
│   ├── models/               # Order, table, kitchen, and waiter data shapes
│   ├── routes/               # Express route definitions
│   ├── services/             # Order workflow and kitchen-status business logic
│   ├── utils/                # Shared helpers
│   ├── validators/           # Validation for create/edit/status updates
│   └── views/                # Server-rendered templates
│       ├── kitchen/          # Main kitchen order-board screens
│       ├── layouts/          # Shared page layouts
│       ├── orders/           # Create, edit, detail, and order-list screens
│       ├── partials/         # Reusable template fragments
│       └── tables/           # Five-table waiter screens
└── tests/                    # Route, service, and workflow tests
```

The application domain will start with one kitchen, one waiter, and tables **T1–T5**. Orders will keep their source table and move through a status workflow such as `new → confirmed → preparing → ready → served`, with edit and delete actions controlled by the order service.
