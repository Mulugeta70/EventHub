# from django.db import models
# from django.shortcuts import render

# from rest_framework.views import APIView
# from rest_framework.response import Response
# from rest_framework.permissions import IsAuthenticated
# from rest_framework import status, generics
# from rest_framework.permissions import AllowAny

# from .models import Event, Ticket, Location
# from .permissions import IsOrganizer
# from .serializers import EventSerializer, TicketSerializer
# from notifications.services import send_booking_confirmation
# from django.shortcuts import get_object_or_404

# from django.db import IntegrityError, transaction
# from django.db.models import Q


# # Create your views here.

# class Create_Event_View(APIView):
#     permission_classes = [IsAuthenticated, IsOrganizer]  # only allow authenticated organizers
    
#     def post(self, request):
#         serializer = EventSerializer(data=request.data, context={"request": request})
#         serializer.is_valid(raise_exception=True)
#         event = serializer.save()
        
#         return Response(EventSerializer(event).data, status=status.HTTP_201_CREATED)
    
# class Delete_Event_View(APIView):
#     permission_classes = [IsAuthenticated, IsOrganizer] # only allow authenticated organizers
    
#     def delete(self, request, event_id: int):
#         event = get_object_or_404(Event, event_id=event_id)
        
#         if event.organizer != request.user:
#             return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        
#         event.delete()
#         return Response(status=status.HTTP_204_NO_CONTENT)
    
# class Get_All_Events(APIView):
#     permission_classes = [AllowAny] # allow any logged in user

#     def get(self, request):
#         events = Event.objects.all().order_by("-created_at")
#         serializer = EventSerializer(events, many=True)
#         return Response(serializer.data, status=status.HTTP_200_OK)
    
# class Get_One_Event(APIView):
#     permission_classes = [AllowAny] # allow any logged in user

#     def get(self, request, pk_event):
#         event = Event.objects.filter(event_id=pk_event)
#         serializer = EventSerializer(event, many=True)
#         return Response(serializer.data, status=status.HTTP_200_OK)
    
# class Get_Search_Events(APIView):
#     permission_classes = [IsAuthenticated] # allow any logged in user
    
#     def get(self, request):
#         query = request.query_params.get("q", "")
#         filters = Q(title__icontains=query) | Q(description__icontains=query) | Q(location__title__icontains=query)  
#         events = Event.objects.filter(filters).order_by("-created_at")
#         serializer = EventSerializer(events, many=True)
#         return Response(serializer.data, status=status.HTTP_200_OK)
    
# class Get_Attendees_View(APIView):
#     permission_classes = [IsAuthenticated, IsOrganizer]

#     def get(self, request, event_id: int):
#         event = get_object_or_404(Event, event_id=event_id)

#         if event.organizer != request.user:
#             return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)

#         tickets = Ticket.objects.filter(event=event).select_related("user")

#         attendees = [
#             {
#                 "ticket_id": ticket.ticket_id,
#                 "user_id": ticket.user.pk,
#                 "first_name": ticket.user.first_name,
#                 "last_name": ticket.user.last_name,
#                 "email": ticket.user.email,
#                 "created_at": ticket.created_at,
#             }
#             for ticket in tickets
#         ]

#         return Response(
#             {
#                 "event_id": event.event_id,
#                 "attendees": attendees,
#             },
#             status=status.HTTP_200_OK,
#         )
    
# class Register_For_Event_View(APIView):
#     permission_classes = [IsAuthenticated]

#     @transaction.atomic
#     def post(self, request, event_id: int):
#         # lock the event row inside the transaction
#         event = Event.objects.select_for_update().get(event_id=event_id)

#         if Ticket.objects.filter(event=event).count() >= event.capacity:
#             return Response({"detail": "Event is full."}, status=status.HTTP_409_CONFLICT)

#         try:
#             ticket = Ticket.objects.create(user=request.user, event=event)
#             send_booking_confirmation(ticket)
#         except IntegrityError:
#             return Response({"detail": "Already registered."}, status=status.HTTP_409_CONFLICT)

#         return Response(TicketSerializer(ticket).data, status=status.HTTP_201_CREATED)


# class Get_My_Tickets(APIView):
#     permission_classes = [IsAuthenticated] # allow any logged in user to see their registered events
    
#     def get(self, request):
#         tickets = Ticket.objects.filter(user=request.user).select_related("event").order_by("-created_at")
#         serializer = TicketSerializer(tickets, many=True)
#         return Response(serializer.data, status=status.HTTP_200_OK)
           
# class Unregister_For_Event_View(APIView):
#     permission_classes = [IsAuthenticated]
    
#     def post(self, request, event_id: int):
#         event = get_object_or_404(Event, event_id=event_id)
    
#         deleted_count, _ = Ticket.objects.filter(
#             user=request.user,
#             event=event
#         ).delete()        
        
#         if deleted_count == 0:
#             #There was no ticket with the account and associated event
#             return Response({"detail": "Not registered."}, status=status.HTTP_404_NOT_FOUND)

#         return Response(status=status.HTTP_204_NO_CONTENT)
    
# class Get_My_Events_View(APIView):
#     permission_classes = [IsAuthenticated]

#     # What this SQL query would look like
#     # SELECT *
#     # FROM event JOIN ticket ON event.event_id = ticket.event_id
#     # WHERE user_id = this_user_id;
    
#     def get(self, request):
#         events = (
#             Event.objects
#             .filter(ticket__user=request.user)
#             .distinct()
#             .order_by("-created_at")
#         )
#         serializer = EventSerializer(events, many=True)
#         return Response(serializer.data, status=status.HTTP_200_OK)


# class Get_Event_Remaining_Capacity(APIView):
#     permission_classes = [IsAuthenticated]

#     def get(self, request, event_id: int):
#         event = get_object_or_404(Event, event_id=event_id)

#         registered_count = Ticket.objects.filter(event=event).count()
#         remaining_capacity = max(event.capacity - registered_count, 0)

#         return Response(
#             {
#                 "event_id": event.event_id,
#                 "title": event.title,
#                 "capacity": event.capacity,
#                 "registered": registered_count,
#                 "remaining_capacity": remaining_capacity,
#             },
#             status=status.HTTP_200_OK,
#         )

# class Update_Event_View(APIView):
#     permission_classes = [IsAuthenticated, IsOrganizer]

#     def get_object(self, pk):
#         return get_object_or_404(Event, pk=pk)

#     def get(self, request, *args, **kwargs):
#         pk = self.kwargs.get('pk')
#         # event = self.get_object(pk)
#         event = get_object_or_404(Event, pk=pk)
        
#         if event.organizer != request.user:
#             return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        
#         serializer = EventSerializer(event, data=request.data, partial=True)
#         if serializer.is_valid():
#             return Response(serializer.data, status=status.HTTP_200_OK)
#         else:    
#             return Response(serializer.errors, status=status.HTTP_404_NOT_FOUND)

#     def patch(self, request, pk, *args, **kwargs):
#         pk = self.kwargs.get('pk')
#         event = self.get_object(pk)
        
#         if event.organizer != request.user:
#             return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        
#         # Need partial to be True, that allows partial updates which most updates will be
#         serializer = EventSerializer(event, data=request.data, partial=True)
#         if serializer.is_valid():
#             serializer.save()
#             return Response(serializer.data, status=status.HTTP_200_OK)
#         return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# from urllib.parse import quote_plus

# def build_google_directions_url(location: Location, mode: str) -> str: 
#     parts = [
#         location.address,
#         location.city,
#         location.state,
#         location.country,
#     ]

#     address = ", ".join(p for p in parts if p)

#     destination = quote_plus(address)

#     return (
#         "https://www.google.com/maps/dir/?api=1"
#         f"&destination={destination}&travelmode={mode}"
#     )

# class TravelMode(models.TextChoices):
#     DRIVING = "driving", "Driving"
#     WALKING = "walking", "Walking"
#     BICYCLING = "bicycling", "Bicycling"
#     TRANSIT = "transit", "Transit"

# class GetTravelDirectionsView(APIView):
#     def get(self, request, event_id):
#         event = Event.objects.get(pk=event_id)

#         mode = request.GET.get("mode", TravelMode.DRIVING)
        
#         if mode not in TravelMode.values:
#             return Response({"error": "Invalid travel mode"}, status=400)

#         if(event.location is None):
#             return Response({
#                 "event_id": event.event_id,
#                 "location": "Online only"
#                 }, status=status.HTTP_200_OK
#             )
        
#         url = build_google_directions_url(event.location, mode)

#         return Response({
#             "event_id": event.event_id,
#             "mode": mode,
#             "label": TravelMode(mode).label,
#             "url": url,
#         }, status=status.HTTP_200_OK
#         )





from django.db import models
from django.shortcuts import render

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status, generics
from rest_framework.permissions import AllowAny

from .models import Event, Ticket, Location
from .permissions import IsOrganizer
from .serializers import EventSerializer, TicketSerializer
from notifications.services import send_booking_confirmation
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
    permission_classes = [IsAuthenticated, IsOrganizer]
    
    def delete(self, request, event_id: int):
        event = get_object_or_404(Event, event_id=event_id)
        if event.organizer != request.user:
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
    
class Get_Attendees_View(APIView):
    permission_classes = [IsAuthenticated, IsOrganizer]

    def get(self, request, event_id: int):
        event = get_object_or_404(Event, event_id=event_id)

        if event.organizer != request.user:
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
    permission_classes = [IsAuthenticated, IsOrganizer]

    def get_object(self, pk):
        return get_object_or_404(Event, pk=pk)

    def get(self, request, *args, **kwargs):
        pk = self.kwargs.get('pk')
        event = get_object_or_404(Event, pk=pk)
        if event.organizer != request.user:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        serializer = EventSerializer(event, data=request.data, partial=True)
        if serializer.is_valid():
            return Response(serializer.data, status=status.HTTP_200_OK)
        else:    
            return Response(serializer.errors, status=status.HTTP_404_NOT_FOUND)

    def patch(self, request, pk, *args, **kwargs):
        pk = self.kwargs.get('pk')
        event = self.get_object(pk)
        if event.organizer != request.user:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        serializer = EventSerializer(event, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from urllib.parse import quote_plus

def build_google_directions_url(location: Location, mode: str) -> str: 
    parts = [location.address, location.city, location.state]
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
        event = Event.objects.get(pk=event_id)
        mode = request.GET.get("mode", TravelMode.DRIVING)
        if mode not in TravelMode.values:
            return Response({"error": "Invalid travel mode"}, status=400)
        if event.location is None:
            return Response({
                "event_id": event.event_id,
                "location": "Online only"
            }, status=status.HTTP_200_OK)
        url = build_google_directions_url(event.location, mode)
        
        return Response({
            "event_id": event.event_id,
            "mode": mode,
            "label": TravelMode(mode).label,
            "url": url,
        }, status=status.HTTP_200_OK)