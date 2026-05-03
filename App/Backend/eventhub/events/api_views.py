from django.db import models
from django.shortcuts import render

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from rest_framework.permissions import AllowAny

from .models import Event, Ticket, Location, EventReport, FavoriteEvent
from .permissions import IsOrganizer, IsAdmin
from .serializers import EventSerializer, TicketSerializer, EventReportSerializer
from django.shortcuts import get_object_or_404

from django.db import IntegrityError, transaction
from django.db.models import Q


class Create_Event_View(APIView):
    permission_classes = [IsAuthenticated, IsOrganizer]
    
    def post(self, request):
        serializer = EventSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        event = serializer.save()
        return Response(EventSerializer(event).data, status=status.HTTP_201_CREATED)
    
class Delete_Event_View(APIView):
    permission_classes = [IsAuthenticated, IsOrganizer, IsAdmin]
    
    def delete(self, request, event_id: int):
        event = get_object_or_404(Event, event_id=event_id)
        if (not request.user.is_staff) and event.organizer != request.user:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        event.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    
class Get_All_Events(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        events = Event.objects.all().order_by("-created_at")
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class Get_One_Event(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk_event):
        event = Event.objects.filter(event_id=pk_event)
        serializer = EventSerializer(event, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class Get_Search_Events(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        query = request.query_params.get("q", "")
        filters = Q(title__icontains=query) | Q(description__icontains=query) | Q(location__title__icontains=query)  
        events = Event.objects.filter(filters).order_by("-created_at")
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class Get_All_Reports(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        reports = EventReport.objects.all().order_by("-created_at")
        serializer = EventReportSerializer(reports, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class Get_Category_Events(APIView):
    permission_classes = [IsAuthenticated] # allow any logged in user
    
    def get(self, request):
        query = request.query_params.get("q", "")
        filters = Q(category__icontains=query) 
        events = Event.objects.filter(filters).order_by("-created_at")
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class Get_Attendees_View(APIView):
    permission_classes = [IsAuthenticated, IsOrganizer, IsAdmin]

    def get(self, request, event_id: int):
        event = get_object_or_404(Event, event_id=event_id)

        if (not request.user.is_staff) and event.organizer != request.user:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)

        tickets = Ticket.objects.filter(event=event).select_related("user")

        attendees = [
            {
                "ticket_id": ticket.ticket_id,
                "user_id": ticket.user.pk,
                "first_name": ticket.user.first_name,
                "last_name": ticket.user.last_name,
                "email": ticket.user.email,
                "created_at": ticket.created_at,
            }
            for ticket in tickets
        ]

        return Response(
            {"event_id": event.event_id, "attendees": attendees},
            status=status.HTTP_200_OK,
        )
    
from notifications.services import send_booking_confirmation
class Register_For_Event_View(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, event_id: int):
        event = Event.objects.select_for_update().get(event_id=event_id)

        # Block organizer from registering for their own event
        if event.organizer == request.user:
            return Response(
                {"detail": "You cannot register for your own event."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if Ticket.objects.filter(event=event).count() >= event.capacity:
            return Response({"detail": "Event is full."}, status=status.HTTP_409_CONFLICT)

        try:
            ticket = Ticket.objects.create(user=request.user, event=event)
            send_booking_confirmation(ticket)
        except IntegrityError:
            return Response({"detail": "Already registered."}, status=status.HTTP_409_CONFLICT)

        return Response(TicketSerializer(ticket).data, status=status.HTTP_201_CREATED)


class Get_My_Tickets(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        tickets = Ticket.objects.filter(user=request.user).select_related("event").order_by("-created_at")
        serializer = TicketSerializer(tickets, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
           
class Unregister_For_Event_View(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request, event_id: int):
        event = get_object_or_404(Event, event_id=event_id)
        
        # reset reminder flag so that if user re-registers they can get reminder email
        ticket = Ticket.objects.filter(event=event, user=request.user)
        ticket.update(reminder_sent=False)
        
        deleted_count, _ = Ticket.objects.filter(user=request.user, event=event).delete()  
        if deleted_count == 0:
            return Response({"detail": "Not registered."}, status=status.HTTP_404_NOT_FOUND)
        return Response(status=status.HTTP_204_NO_CONTENT)
    
class Get_My_Events_View(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        events = (
            Event.objects
            .filter(ticket__user=request.user)
            .distinct()
            .order_by("-created_at")
        )
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# New view — returns events the organizer created
class Get_Organizer_Events_View(APIView):
    permission_classes = [IsAuthenticated, IsOrganizer]

    def get(self, request):
        events = Event.objects.filter(organizer=request.user).order_by("-created_at")
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class Get_Event_Remaining_Capacity(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, event_id: int):
        event = get_object_or_404(Event, event_id=event_id)
        registered_count = Ticket.objects.filter(event=event).count()
        remaining_capacity = max(event.capacity - registered_count, 0)
        return Response(
            {
                "event_id": event.event_id,
                "title": event.title,
                "capacity": event.capacity,
                "registered": registered_count,
                "remaining_capacity": remaining_capacity,
            },
            status=status.HTTP_200_OK,
        )

class Update_Event_View(APIView):
    permission_classes = [IsAuthenticated, IsOrganizer, IsAdmin]

    def get_object(self, pk):
        return get_object_or_404(Event, pk=pk)

    def get(self, request, *args, **kwargs):
        pk = self.kwargs.get('pk')
        event = get_object_or_404(Event, pk=pk)
        if (not request.user.is_staff) and event.organizer != request.user:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        serializer = EventSerializer(event, data=request.data, partial=True)
        if serializer.is_valid():
            return Response(serializer.data, status=status.HTTP_200_OK)
        else:    
            return Response(serializer.errors, status=status.HTTP_404_NOT_FOUND)

    def patch(self, request, pk, *args, **kwargs):
        pk = self.kwargs.get('pk')
        event = self.get_object(pk)
        if (not request.user.is_staff) and event.organizer != request.user:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        serializer = EventSerializer(event, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from urllib.parse import quote_plus

def build_google_directions_url(location: Location, mode: str) -> str: 
    parts = [
        location.address,
        location.city,
        location.state,
        location.zipcode,
    ]

    address = ", ".join(p for p in parts if p)
    destination = quote_plus(address)
    return (
        "https://www.google.com/maps/dir/?api=1"
        f"&destination={destination}&travelmode={mode}"
    )

class TravelMode(models.TextChoices):
    DRIVING = "driving", "Driving"
    WALKING = "walking", "Walking"
    BICYCLING = "bicycling", "Bicycling"
    TRANSIT = "transit", "Transit"

class GetTravelDirectionsView(APIView):
    def get(self, request, event_id):
        event = get_object_or_404(Event, pk=event_id)  

        if(event.location is None):
            return Response({
                "event_id": event.event_id,
                "location": "Online only"
                }, status=status.HTTP_200_OK
            )

        directions = []

        for mode in TravelMode:
            directions.append({
                "mode": mode.value,
                "label": mode.label,
                "url": build_google_directions_url(
                    event.location,
                    mode.value
                )
            })

        return Response({
            "event_id": event.event_id,
            "mode": mode,
            "label": TravelMode(mode).label,
            "url": url,
            "directions": directions
            }, status=status.HTTP_200_OK
        )

class GetLocationView(APIView):
    def get(self, request, event_id):
        event = get_object_or_404(Event, pk=event_id)  

        return Response({
            "location": event.location
        })
        
from .services.calendar import (
    get_calendar_event_data,
    generate_google_calendar_url,
    generate_ics_content,
    build_ics_download_url
)

def can_save_event_to_calendar(user, event):
    return event.organizer == user or Ticket.objects.filter(user=user, event=event).exists()

class Get_Calendar_Event_View(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request, event_id):
        event = get_object_or_404(Event, event_id=event_id) # get event
        
        # check if user is registered for the event
        if not can_save_event_to_calendar(request.user, event):
            return Response(
                {"detail": "You must register for this event before saving it to your calendar."},
                status=status.HTTP_403_FORBIDDEN,
            )
        
        event_data = get_calendar_event_data(event) # get formmated calendar data
        
        # get both gc and ical links
        google_url = generate_google_calendar_url(event_data)
        ics_url = build_ics_download_url(request, event.event_id)
        
        return Response({
            "event_id": event_data["event_id"],
            "title": event_data["title"],
            "description": event_data["description"],
            "start_time": event_data["start_time"],
            "end_time": event_data["end_time"],
            "location": event_data["location"],
            "capacity": event_data["capacity"],
            "google_calendar_url": google_url,
            "ics_download_url": ics_url,
            "calendar_ready": True
        })
        
class Get_Download_ICS_View(APIView):
    permission_classes = [IsAuthenticated] 
    
    def get(self, request, event_id):
        event = get_object_or_404(Event, event_id=event_id) # get event
        
        # check if user is registered for the event
        if not can_save_event_to_calendar(request.user, event):
            return Response(
                {"detail": "You must register for this event before saving it to your calendar."},
                status=status.HTTP_403_FORBIDDEN,
            )
            
        event_data = get_calendar_event_data(event) # get formatted calendar data
        
        ics_content = generate_ics_content(event_data, event_id)    # get iCal content

        response = Response(ics_content, content_type="text/calendar")
        response["Content-Disposition"] = f'attachment; filename="event_{event_id}.ics"'
        
        return response

class ReportEventAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, id):
        event = get_object_or_404(Event, event_id=id)

        serializer = EventReportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        if EventReport.objects.filter(user=request.user, event=event).exists():
            return Response(
                {"detail": "You have already reported this event."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer.save(user=request.user, event=event)

        return Response(
            {"detail": "Event reported successfully."},
            status=status.HTTP_201_CREATED,
        )


class FavoriteListView(APIView):
    """GET — list all favorited events for the current user."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        favorites = FavoriteEvent.objects.filter(user=request.user).select_related("event")
        events = [fav.event for fav in favorites]
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data)


class FavoriteToggleView(APIView):
    """POST — add favorite, DELETE — remove favorite."""
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        event = get_object_or_404(Event, event_id=event_id)

        try:
            FavoriteEvent.objects.create(user=request.user, event=event)
        except IntegrityError:
            return Response({"detail": "Already saved."}, status=status.HTTP_409_CONFLICT)

        return Response({"detail": "Event saved to favorites."}, status=status.HTTP_201_CREATED)

    def delete(self, request, event_id):
        deleted, _ = FavoriteEvent.objects.filter(
            user=request.user, event_id=event_id
        ).delete()

        if not deleted:
            return Response({"detail": "Not in favorites."}, status=status.HTTP_404_NOT_FOUND)

        return Response({"detail": "Removed from favorites."})