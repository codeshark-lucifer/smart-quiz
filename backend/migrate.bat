@echo off
echo ================================
echo Database Migration for Last Login
echo ================================
echo.

cd backend

echo Checking if MySQL is running...
echo Make sure XAMPP MySQL is started!
echo.

pause

echo Running migration...
node migrate.js

if %errorlevel% equ 0 (
    echo.
    echo ✅ Migration completed successfully!
    echo Your users table now has last_login tracking.
    echo.
) else (
    echo.
    echo ❌ Migration failed. Check errors above.
    echo.
)

pause
