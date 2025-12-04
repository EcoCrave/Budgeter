# ProjectBudgeter

A multi-company ERM/CRM platform focused on project budgeting, expense tracking, revenue tracking, fund requests, approvals, dashboards, and exports.

## Getting Started

This application is designed to start with a completely empty database. You will create all companies, projects, and users through the user interface.

### 1. Initial Administrator Setup

To get started, you need to create the first administrator account. This is done via an environment variable.

-   **Set the `INITIAL_ADMIN_EMAIL` environment variable.**

    This should be the email address you want to use for the primary administrator account.

-   **Log in for the first time.**

    Navigate to the application and use the email address you set for `INITIAL_ADMIN_EMAIL`. The application will automatically detect that there are no admins and will create your account and a default company for you.

### 2. Managing Employees

Once you have logged in as an administrator, you can start adding other users.

1.  **Navigate to the "Employees" section.**
    This section is only visible to users with the ADMIN role.

2.  **Add Emails to the Allowlist.**
    Before a user can log in, their email must be added to the allowlist. In the "Manage Email Allowlist" card, enter the user's email address, assign them a role (ADMIN or EMPLOYEE), and click "Add".

3.  **User Login.**
    Once an email is on the allowlist, the user can go to the login page and sign in. The system will create a new user account for them associated with your company and the role you assigned.

4.  **Manage User Roles.**
    In the "Manage Users" card, you can see a list of all users who have successfully logged into your company. You can change their roles here at any time. The system will prevent you from removing the last remaining administrator to avoid locking yourself out.
