package main

import (
	"context"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/database"
)

func main() {
	// Load environment variables from .env file
	if err := godotenv.Load(); err != nil {
		log.Println("warning: .env file is not found")
	}

	// Connect to the database
	db, err := database.ConnectPostgres()
	if err != nil {
		log.Fatal("Failed to connect to the database")
	}
	defer db.Close()
	log.Println("Successfully connected to the database")

	router := gin.Default() //create gin router instance

	//healthy check endpoint
	router.GET("api/v1/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "simba Home Service API is running",
			"status":  "healthy",
		})
	})

	//database health check endpoint
	router.GET("api/v1/health/db", func(c *gin.Context) {
		if err := db.Ping(context.Background()); err != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"success": false,
				"message": "database connection is not healthy",
				"status":  "unhealthy",
			})
			return
		}
		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "database connection is healthy",
			"status":  "healthy",
		})
	})
	log.Println("Starting simba Home Service API on port 8080")

	//start the server on port 8080
	if err := router.Run(":8080"); err != nil {
		panic(err)
	}
}
