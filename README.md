# Email Marketing Web Application : MultiMail

A modern **Email Marketing Web Application** built with **Laravel 11**, **React.js**, **Bootstrap 5**, and **MySQL**. The application allows a single administrator to manage recipients, create email templates, and send personalized bulk emails efficiently.

# Overview

This application is designed for businesses that want to send promotional or informational emails to their customers.

Instead of manually sending emails one by one, the administrator can import hundreds or even thousands of recipients from an Excel file, organize them, create reusable email templates, and send personalized emails to selected customers with just a few clicks.

The application is intended for **a single administrator**, so there is no registration page. The administrator account is created directly in the database.

##  Home Page

The application starts with a modern landing page. Clicking the **Get Started** button redirects the administrator to the login page.

<p align="center">
    <img src="screenshots/home.png" width="900">
</p>


## Authentication

Only one administrator can access the system.

* Secure login
* No registration page
* Administrator account stored directly in the database

<p align="center">
    <img src="screenshots/login.png" width="900">
</p>

---

## Dashboard

The dashboard provides an overview of the entire application.

It displays:

* Total recipients
* Total email templates
* Daily sent emails
* Recent activities
* Email statistics

<p align="center">
    <img src="screenshots/dashboard.png" width="900">
</p>

# Recipient Management

The administrator can manage all recipients inside the application.

Features include:

* Add recipients manually
* Edit recipient information
* Delete recipients
* View recipient details
* Search recipients

<p align="center">
    <img src="screenshots/recipents.png" width="900">
</p>

---

# Bulk Import from Excel

Instead of adding recipients one by one, the administrator can import an Excel file containing customer names and email addresses.

Supported operations:

* Bulk recipient import
* Automatic data processing
* Fast insertion into the database

<p align="center">
    <img src="screenshots/addingdestbyexcel.png" width="900">
</p>

---

# Email Template Management

The application allows creating reusable email templates.

The administrator can:

* Create templates
* Edit templates
* Delete templates
* View template details

<p align="center">
    <img src="screenshots/alltemplates.png" width="900">
</p>

# Bulk Personalized Email Sending

Once recipients and templates are prepared, the administrator can send personalized emails to selected customers.

Each recipient receives an individual email containing personalized information.

This feature is ideal for:

* Promotional campaigns
* Product announcements
* Marketing newsletters
* Business communications

<p align="center">
    <img src="screenshots/email.png" width="900">
</p>


# Technologies Used

## Backend

* Laravel 11
* PHP
* MySQL

## Frontend

* React.js
* Bootstrap 5
* Axios
* React Router

# Application Workflow

1. Open the Home page.
2. Click **Get Started**.
3. Log in as the administrator.
4. Import recipients from an Excel file or add them manually.
5. Manage recipient information.
6. Create email templates.
7. Select recipients.
8. Send personalized bulk emails.
9. Monitor application statistics from the dashboard.


# Use Cases

This application can be used by:

* Online stores
* Small businesses
* Marketing agencies
* Educational institutions
* Companies sending newsletters
* Promotional campaigns

# User Management

The application is designed for **a single administrator**.

There is:

* ✅ Login page
* ❌ Registration page

The administrator account is inserted directly into the database.
