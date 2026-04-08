from django.urls import path
from .api_views import (
    RegisterView, 
    LoginView, 
    LogoutView, 
    RefreshView, 
    ProfileView,
    PasswordResetRequestView,
    PasswordResetConfirmView,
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
    path("api/auth/profile/", ProfileView.as_view(), name="profile"),
    # post — request password reset email
    path("api/auth/password-reset/", PasswordResetRequestView.as_view(), name="password-reset"),
    # post — confirm reset with token + new password
    path("api/auth/password-reset/confirm/", PasswordResetConfirmView.as_view(), name="password-reset-confirm"),
]