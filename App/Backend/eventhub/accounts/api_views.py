from typing import cast

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status

from .serializers import RegisterSerializer, UserSerializer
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
        send_onboarding_email(UserSerializer(user).data) # TODO: add app name, maybe link
        
        # Decide what to return. Often you return the created user (minus password)
        return Response((UserSerializer(user).data), status=status.HTTP_201_CREATED)
        
class ProfileView(APIView):
    permission_classes = [IsAuthenticated] # only allow logged-in users
    
    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK) 
    

