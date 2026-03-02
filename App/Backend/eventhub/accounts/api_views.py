from typing import cast

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from .serializers import RegisterSerializer, LoginSerializer


class RegisterView(APIView):
    permission_classes = []  # allow anyone

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        # Decide what to return. Often you return the created user (minus password),
        # or return a token if you’re using JWT/session.
        return Response(
            {
                "user": {
                    "id": user.id, # type: ignore
                    "email": user.email, # type: ignore
                    "first_name": getattr(user, "first_name", ""),
                    "last_name": getattr(user, "last_name", ""),
                }
            },
            status=status.HTTP_201_CREATED,
        )
        
class LoginView(APIView):
    permission_classes = []
    
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        return Response(
            {
                "message": "We should set up JWT tokens"
            }
        )
    

