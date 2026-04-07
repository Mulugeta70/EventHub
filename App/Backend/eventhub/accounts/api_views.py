from typing import cast

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.conf import settings

from .serializers import RegisterSerializer, LoginSerializer, UserSerializer
from .models import User, Organizer
from notifications.services import send_onboarding_email
from django.contrib.auth import authenticate


class RegisterView(APIView):
    """ Handle user registration (signup) requests. """
    permission_classes = [AllowAny]  # allow anyone

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # send onboarding email
        send_onboarding_email(user) # TODO: add app name, maybe link
        
        # Decide what to return. Often you return the created user (minus password)
        return Response((UserSerializer(user).data), status=status.HTTP_201_CREATED)
    
class LoginView(APIView):
    permission_classes = [AllowAny] # allow any user to attempt login
    
    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        
        # generate JWT token for authenticated user
        user = serializer.validated_data["user"]
        refresh = RefreshToken.for_user(user)
        access = refresh.access_token
        
        response = Response(
            {"message": "Login successful"},
            status=status.HTTP_200_OK
        )
        # set access token in http only cookie
        response.set_cookie(
            key="access_token",
            value=str(access),
            httponly=settings.SIMPLE_JWT["HTTP_ONLY"],
            secure=settings.SIMPLE_JWT["SECURE"],
            samesite=settings.SIMPLE_JWT["SAME_SITE"],
            max_age = int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
        )
        
        # set refresh token in http only cookie
        response.set_cookie(
            key="refresh_token",
            value=str(refresh),
            httponly=settings.SIMPLE_JWT["HTTP_ONLY"],
            secure=settings.SIMPLE_JWT["SECURE"],
            samesite=settings.SIMPLE_JWT["SAME_SITE"],
            max_age = int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds())
        )
        
        return response
class  LogoutView(APIView):
    permission_classes = [IsAuthenticated] # only logged in users can logout
    
    def post(self, request):
        response = Response(
            {"detail": "Successfully logged out."},
            status=status.HTTP_200_OK
        )
        
        # delete both access and refresh tokens from cookies
        response.delete_cookie("access_token")
        response.delete_cookie("refresh_token")
        
        return response
        
    
class RefreshView(APIView):
    permission_classes = [AllowAny] # in case access token already expired
    
    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        
        if not refresh_token:
            return Response(
                {"detail": "Refresh token not provided."}, 
                status=status.HTTP_401_UNAUTHORIZED
            ) 
            
        try:
            refreshed = RefreshToken(refresh_token)
            new_access = refreshed.access_token
        except Exception:
            return Response(
                {"detail": "Invalid refresh token."},
                status=status.HTTP_401_UNAUTHORIZED
            )
            
        response = Response(
            {"detail": "Token refreshed."},
            status=status.HTTP_200_OK
        )
        
        # set new access token in cookie
        response.set_cookie(
            key="access_token",
            value=str(new_access),
            httponly=settings.SIMPLE_JWT["HTTP_ONLY"],
            secure=settings.SIMPLE_JWT["SECURE"],
            samesite=settings.SIMPLE_JWT["SAME_SITE"], 
            max_age = int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
        )
        
        return response
    
class ProfileView(APIView):
    permission_classes = [IsAuthenticated] # only logged in users can view their profile
    
    def get(self, request):
        serializer = UserSerializer(request.user)
        
        return Response(serializer.data, status=status.HTTP_200_OK) 

