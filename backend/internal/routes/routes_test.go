package routes

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"github.com/FREEDOMZEGREAT/simbaHomeService/backend/internal/config"
)

func TestCORSAllowsConfiguredWebOriginsOnly(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	SetupRoutes(
		router,
		nil,
		config.AdminMFAConfig{},
		"https://admin.example.com",
		"https://customer.example.com",
	)

	for _, origin := range []string{
		"https://admin.example.com",
		"https://customer.example.com",
	} {
		request := httptest.NewRequest(http.MethodOptions, "/api/v1/guest-orders", nil)
		request.Header.Set("Origin", origin)
		response := httptest.NewRecorder()
		router.ServeHTTP(response, request)

		if response.Code != http.StatusNoContent {
			t.Errorf("preflight from %q status = %d, want %d", origin, response.Code, http.StatusNoContent)
		}
		if got := response.Header().Get("Access-Control-Allow-Origin"); got != origin {
			t.Errorf("preflight from %q allow-origin = %q", origin, got)
		}
	}

	request := httptest.NewRequest(http.MethodOptions, "/api/v1/guest-orders", nil)
	request.Header.Set("Origin", "https://untrusted.example.com")
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)
	if response.Code != http.StatusForbidden {
		t.Errorf("untrusted preflight status = %d, want %d", response.Code, http.StatusForbidden)
	}
	if got := response.Header().Get("Access-Control-Allow-Origin"); got != "" {
		t.Errorf("untrusted preflight allow-origin = %q, want empty", got)
	}
}
