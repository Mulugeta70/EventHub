from django.urls import path
from .api_views import RegisterView, LoginView, LogoutView, RefreshView, ProfileView

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

""" Defines URL patterns for the accounts app, mapping endpoints to API views 
    for user registration, login, logout, and token refresh.
"""
urlpatterns = [
    # post
    path("api/auth/register/", RegisterView.as_view(), name="register"),
    # post
    path("api/auth/login/", LoginView.as_view(), name="login"),
    # post
    path("api/auth/logout/", LogoutView.as_view(), name="logout"),
    # get
    path("api/auth/refresh/", RefreshView.as_view(), name="refresh"),
    # get
    path("api/auth/profile/", ProfileView.as_view(), name="profile")
]