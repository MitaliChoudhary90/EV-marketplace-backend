# MeraEV Backend 


# Brand Management API

This is a RESTful API for managing brand data and its associated entities such as dealers, vehicles, and leads. It provides a comprehensive set of endpoints for CRUD operations and data retrieval.
## Endpoints

| Method | URL | Description |
| :--- | :--- | :--- |
| **Brands** | | |
| `POST` | `/api/brands` | Create a new brand |
| `GET` | `/api/brands` | Get all brands |
| `GET` | `/api/brands/:id` | Get a brand by its ID |
| `PUT` | `/api/brands/:id` | Update an existing brand |
| `DELETE` | `/api/brands/:id` | Delete a brand and its associated data |
| **Related Data** | | |
| `GET` | `/api/brands/:id/dealers` | Get all dealers associated with a brand |
| `GET` | `/api/brands/:id/vehicles` | Get all vehicles associated with a brand |
| `GET` | `/api/brands/:id/leads` | Get all leads assigned to dealers of a brand |
| `GET` | `/api/brands/:id/analytics` | Get analytics data for a brand |
| `GET` | `/api/brands/:id/reports` | Get reports for a brand |

## 🚗 Dealer Management API

This module provides RESTful APIs to manage **Dealers** and link them to **Brands**.

Dealers can:

- Be **created, updated, listed, and deleted**
- Track their **performance metrics** (leads, conversions, response time)
- Be fetched by their **brand association**

---


---

## **Endpoints**

| Method | Endpoint | Description |
|---------|------------------------------|---------------------------------|
| **POST** | `/api/dealers` | Create a new dealer |
| **GET** | `/api/dealers` | Get all dealers |
| **GET** | `/api/dealers/:id` | Get dealer by ID |
| **PUT** | `/api/dealers/:id` | Update dealer details |
| **DELETE** | `/api/dealers/:id` | Delete a dealer |
| **GET** | `/api/dealers/brand/:brandId` | Get all dealers for a brand |

---

## **Dealer Schema**

| Field | Type | Description |
|------------|----------|--------------------------------|
| `brandId` | ObjectId | Reference to the Brand |
| `dealerName` | String | Dealer's Name |
| `contactInfo.email` | String | Dealer's Email Address |
| `contactInfo.phone` | String | Dealer's Phone Number |
| `status` | String | `active` / `suspended` |
| `performance.leadsGenerated` | Number | Number of leads generated |
| `performance.conversions` | Number | Number of leads converted |
| `performance.avgResponseTime` | Number | Average response time (in minutes) |
| `insertedDate` | Number | Timestamp of creation (Epoch in milliseconds) |
| `updatedDate` | Number | Timestamp of last update (Epoch in milliseconds) |

---

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
>>>>>>> f2aaa74 (Update README.md )
=======
## 🚗 Dealer Management API

This module provides RESTful APIs to manage **Dealers** and link them to **Brands**.

Dealers can:

- Be **created, updated, listed, and deleted**
- Track their **performance metrics** (leads, conversions, response time)
- Be fetched by their **brand association**

---


---

## **Endpoints**

| Method | Endpoint | Description |
|---------|------------------------------|---------------------------------|
| **POST** | `/api/dealers` | Create a new dealer |
| **GET** | `/api/dealers` | Get all dealers |
| **GET** | `/api/dealers/:id` | Get dealer by ID |
| **PUT** | `/api/dealers/:id` | Update dealer details |
| **DELETE** | `/api/dealers/:id` | Delete a dealer |
| **GET** | `/api/dealers/brand/:brandId` | Get all dealers for a brand |

---

## **Dealer Schema**

| Field | Type | Description |
|------------|----------|--------------------------------|
| `brandId` | ObjectId | Reference to the Brand |
| `dealerName` | String | Dealer's Name |
| `contactInfo.email` | String | Dealer's Email Address |
| `contactInfo.phone` | String | Dealer's Phone Number |
| `status` | String | `active` / `suspended` |
| `performance.leadsGenerated` | Number | Number of leads generated |
| `performance.conversions` | Number | Number of leads converted |
| `performance.avgResponseTime` | Number | Average response time (in minutes) |
| `insertedDate` | Number | Timestamp of creation (Epoch in milliseconds) |
| `updatedDate` | Number | Timestamp of last update (Epoch in milliseconds) |

---
>>>>>>> 943e5f8 (Updated README with Dealer Management Endpoints)

