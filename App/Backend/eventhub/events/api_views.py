from django.shortcuts import render

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import Event
from .permissions import IsOrganizer
from .serializers import EventSerializer
from django.shortcuts import get_object_or_404

# Create your views here.

class Create_Event_View(APIView):
    permission_classes = [IsAuthenticated, IsOrganizer]  # only allow authenticated organizers
    
    def post(self, request):
        serializer = EventSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        event = serializer.save()
        return Response(EventSerializer(event).data, status=status.HTTP_201_CREATED)
    
class Delete_Event_View(APIView):
    permission_classes = [IsAuthenticated, IsOrganizer] # only allow authenticated organizers
    
    def delete(self, request, event_id: int):
        event = get_object_or_404(Event, event_id=event_id)
        
        if event.organizer != request.user:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        
        event.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    
class Get_All_Events(APIView):
    permission_classes = [IsAuthenticated] # allow any logged in user
    
    def get(self, request):
        events = Event.objects.all().order_by("-created_at")
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    