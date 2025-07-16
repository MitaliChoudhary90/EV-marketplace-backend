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
<<<<<<< HEAD

=======
>>>>>>> f2aaa74 (Update README.md )
