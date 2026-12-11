package routes

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/config"
	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/handlers"
	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/modules/adminauth"
	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/modules/guestorder"
)

func SetupRoutes(
	router *gin.Engine,
	db *pgxpool.Pool,
	mfaConfig config.AdminMFAConfig,
	adminOrigin string,
	customerOrigin string,
) {
	healthHandler := handlers.NewHealthHandler(db)
	adminAuthHandler := adminauth.NewHandler(db, mfaConfig)
	guestOrderHandler := guestorder.NewHandler(db)

	router.Use(cors(adminOrigin, customerOrigin))

	api := router.Group("/api/v1")
	{
		api.GET("/health", healthHandler.Check)
		api.GET("/health/db", healthHandler.CheckDatabase)
		api.POST("/guest-orders", limitBodySize(), guestOrderHandler.Create)

		admin := api.Group("/admin/auth")
		admin.Use(limitBodySize())
		adminAuthHandler.RegisterRoutes(admin)
	}
}

func cors(allowedOrigins ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		allowed := false
		for _, allowedOrigin := range allowedOrigins {
			if origin != "" && origin == allowedOrigin {
				allowed = true
				break
			}
		}
		if origin != "" && !allowed {
			if c.Request.Method == http.MethodOptions {
				c.AbortWithStatus(http.StatusForbidden)
				return
			}
			c.Next()
			return
		}

		if allowed {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Access-Control-Allow-Credentials", "true")
			c.Header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			c.Header("Access-Control-Allow-Headers", "Content-Type")
			c.Header("Vary", "Origin")
		}

		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

func limitBodySize() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 1<<20)
		c.Next()
	}
}
