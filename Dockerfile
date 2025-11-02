# Use the official PHP image with Apache
FROM php:8.2-apache

# Install SQLite development libraries
RUN apt-get update && apt-get install -y libsqlite3-dev

# Install SQLite extension for PHP
RUN docker-php-ext-install pdo pdo_sqlite

# Enable Apache mod_rewrite (if needed for URL rewriting)
RUN a2enmod rewrite

# Set the working directory
WORKDIR /var/www/html

# Copy the application files
COPY . .

# Set permissions for the web server
RUN chown -R www-data:www-data /var/www/html

# Expose port 80
EXPOSE 80
