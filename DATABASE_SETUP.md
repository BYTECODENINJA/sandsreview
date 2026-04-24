### MySQL Database Setup Guide

This guide provides instructions on how to manually set up a new MySQL database for the Sandsites project.

#### 1. Create the Database
You can create the database using a MySQL client (like MySQL Shell, MySQL Workbench, or DataGrip).

```sql
CREATE DATABASE sands_db;
```

#### 2. Configure Environment Variables
Update the `backend/.env` file with your new database credentials:

```env
DATABASE_URL=mysql://YOUR_USER:YOUR_PASSWORD@localhost:3306/sands_db
```

Replace `YOUR_USER` and `YOUR_PASSWORD` with your actual MySQL credentials.

#### 3. Initialize the Database Schema
Once the database is created and the `.env` file is updated, run the following command in the `backend` directory to push the schema to your new database:

```bash
cd backend
npx prisma db push
```

Alternatively, if you want to start a new migration history:

```bash
npx prisma migrate dev --name init
```

#### 4. Seed the Database (Optional)
To populate the database with initial data:

```bash
npx prisma db seed
```

---

### DataGrip Specific Actions

If you are using **DataGrip**, follow these steps to manage your new database:

1.  **Add New Data Source**:
    *   Open DataGrip.
    *   In the **Database** tool window (usually on the left), click the **+** (New) button.
    *   Select **Data Source** -> **MySQL**.
2.  **Configure Connection**:
    *   **Host**: `localhost` (or your database host).
    *   **Port**: `3306`.
    *   **User**: Your MySQL username.
    *   **Password**: Your MySQL password.
    *   **Database**: `sands_db` (or leave blank and create it in the console).
3.  **Test Connection**:
    *   Click **Test Connection** to ensure everything is correct.
    *   If you get a driver error, click the **Download** link provided by DataGrip to download the missing MySQL driver.
4.  **Create Database via Console**:
    *   If the database doesn't exist yet, right-click the data source -> **New** -> **Query Console**.
    *   Type `CREATE DATABASE sands_db;` and execute it (Ctrl+Enter).
5.  **Visualize Schema**:
    *   After running `npx prisma db push`, right-click on the database in DataGrip and select **Refresh** to see the newly created tables and relationships.
