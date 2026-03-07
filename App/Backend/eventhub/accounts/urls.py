from django.urls import path
from .api_views import RegisterView, ProfileView

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

""" Defines URL patterns for the accounts app, mapping endpoints to API views 
    for user registration and login.
"""
urlpatterns = [
    # post
    path("api/auth/register/", RegisterView.as_view(), name="register"),
    # get
    path("api/auth/profile/", ProfileView.as_view(), name="profile"),
    
    # post
    path("api/login/", TokenObtainPairView.as_view(), name="token_obtain_pairs"),
    # post
    path("api/login/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]