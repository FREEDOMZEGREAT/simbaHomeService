package main

import (
	"log"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/config"
	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/database"
	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/routes"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("Warning: .env file not found")
	}

	mfaConfig, err := config.LoadAdminMFA()
	if err != nil {
		log.Fatalf("Admin email verification configuration is invalid: %v", err)
	}
	adminOrigin, err := config.LoadAdminOrigin()
	if err != nil {
		log.Fatalf("Admin origin configuration is invalid: %v", err)
	}
	customerOrigin, err := config.LoadCustomerOrigin()
	if err != nil {
		log.Fatalf("Customer origin configuration is invalid: %v", err)
	}

	db, err := database.ConnectPostgres()
	if err != nil {
		log.Fatalf("Database connection failed: %v", err)
	}
	defer db.Close()

	log.Println("Successfully connected to the database")

	router := gin.Default()

	routes.SetupRoutes(router, db, mfaConfig, adminOrigin, customerOrigin)

	log.Println("Starting Simba Home Services API on port 8080")

	if err := router.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}
