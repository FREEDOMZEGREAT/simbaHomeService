package guestorder

import (
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Handler struct {
	db *pgxpool.Pool
}

type createRequest struct {
	CustomerName       string     `json:"customer_name" binding:"required,min=2,max=150"`
	CustomerPhone      string     `json:"customer_phone" binding:"required,min=5,max=30"`
	CustomerEmail      string     `json:"customer_email" binding:"omitempty,email,max=255"`
	ServiceDescription string     `json:"service_description" binding:"required,min=3,max=2000"`
	ServiceAddress     string     `json:"service_address" binding:"required,min=5,max=1000"`
	City               string     `json:"city" binding:"required,min=2,max=100"`
	PreferredTime      *time.Time `json:"preferred_time"`
}

func NewHandler(db *pgxpool.Pool) *Handler {
	return &Handler{db: db}
}

func (h *Handler) Create(c *gin.Context) {
	var request createRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order details"})
		return
	}

	request.CustomerName = strings.TrimSpace(request.CustomerName)
	request.CustomerPhone = strings.TrimSpace(request.CustomerPhone)
	request.CustomerEmail = strings.TrimSpace(request.CustomerEmail)
	request.ServiceDescription = strings.TrimSpace(request.ServiceDescription)
	request.ServiceAddress = strings.TrimSpace(request.ServiceAddress)
	request.City = strings.TrimSpace(request.City)
	if request.CustomerName == "" || request.CustomerPhone == "" ||
		request.ServiceDescription == "" || request.ServiceAddress == "" || request.City == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid order details"})
		return
	}

	var orderID string
	err := h.db.QueryRow(c.Request.Context(), `
		INSERT INTO guest_service_orders (
			customer_name,
			customer_phone,
			customer_email,
			service_description,
			service_address,
			city,
			preferred_time
		)
		VALUES ($1, $2, NULLIF($3, ''), $4, $5, $6, $7)
		RETURNING id
	`,
		request.CustomerName,
		request.CustomerPhone,
		request.CustomerEmail,
		request.ServiceDescription,
		request.ServiceAddress,
		request.City,
		request.PreferredTime,
	).Scan(&orderID)
	if err != nil {
		log.Printf("guest order could not be saved: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "unable to place order"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"id":      orderID,
		"status":  "pending",
		"message": "Your service request has been received",
	})
}
