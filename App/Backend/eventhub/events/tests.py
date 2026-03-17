from django.test import TestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase, APIRequestFactory, force_authenticate

from accounts.models import User, Organizer
from events.models import Event, Ticket
from events.api_views import (
    Create_Event_View,
    Delete_Event_View,
    Get_All_Events,
    Get_Search_Events,
    Get_Attendees_View,
    Register_For_Event_View,
    Unregister_For_Event_View,
    Get_My_Tickets,
    Get_My_Events_View,
    Update_Event_View,
    Get_Event_Remaining_Capacity
)


class BaseEventTestCase(APITestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

        self.organizer_user = User.objects.create_user(
            email="org@example.com",
            password="Passw0rd!123",
            first_name="Org",
            last_name="Owner",
        )
        Organizer.objects.create(
            user=self.organizer_user,
            company="Acme",
            website="https://acme.example.com",
        )

        self.other_organizer_user = User.objects.create_user(
            email="otherorg@example.com",
            password="Passw0rd!123",
            first_name="Other",
            last_name="Organizer",
        )
        Organizer.objects.create(
            user=self.other_organizer_user,
            company="OtherCo",
            website="https://other.example.com",
        )

        self.attendee_user = User.objects.create_user(
            email="attendee@example.com",
            password="Passw0rd!123",
            first_name="Ann",
            last_name="Tendee",
        )

        self.other_attendee_user = User.objects.create_user(
            email="otherattendee@example.com",
            password="Passw0rd!123",
            first_name="Otto",
            last_name="Guest",
        )

        self.event = Event.objects.create(
            title="Test Event",
            description="Main event for testing",
            datetime=timezone.now(),
            location="San Francisco",
            capacity=2,
            organizer=self.organizer_user,
        )

        self.other_event = Event.objects.create(
            title="Other Event",
            description="Second event for testing",
            datetime=timezone.now(),
            location="New York",
            capacity=5,
            organizer=self.other_organizer_user,
        )


class CreateEventTests(BaseEventTestCase):
    def test_organizer_can_create_event(self):
        request = self.factory.post(
            "/events/create/",
            {
                "title": "Created Event",
                "description": "Created in test",
                "datetime": (timezone.now() + timezone.timedelta(days=1)).isoformat(),
                "location": "Los Angeles",
                "capacity": 100,
            },
            format="json",
        )
        force_authenticate(request, user=self.organizer_user)

        response = Create_Event_View.as_view()(request)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Event.objects.count(), 3)
        self.assertEqual(Event.objects.latest("event_id").title, "Created Event")

    def test_non_organizer_cannot_create_event(self):
        request = self.factory.post(
            "/events/create/",
            {
                "title": "Blocked Event",
                "description": "Should fail",
                "datetime": (timezone.now() + timezone.timedelta(days=1)).isoformat(),
                "location": "Los Angeles",
                "capacity": 100,
            },
            format="json",
        )
        force_authenticate(request, user=self.attendee_user)

        response = Create_Event_View.as_view()(request)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class DeleteEventTests(BaseEventTestCase):
    def test_organizer_can_delete_own_event(self):
        request = self.factory.delete(f"/events/delete/{self.event.event_id}/")
        force_authenticate(request, user=self.organizer_user)

        response = Delete_Event_View.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Event.objects.filter(event_id=self.event.event_id).exists())

    def test_other_organizer_cannot_delete_someone_elses_event(self):
        request = self.factory.delete(f"/events/delete/{self.event.event_id}/")
        force_authenticate(request, user=self.other_organizer_user)

        response = Delete_Event_View.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertTrue(Event.objects.filter(event_id=self.event.event_id).exists())


class GetAllEventsTests(BaseEventTestCase):
    def test_authenticated_user_can_get_all_events(self):
        request = self.factory.get("/events/")
        force_authenticate(request, user=self.attendee_user)

        response = Get_All_Events.as_view()(request)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        returned_titles = {item["title"] for item in response.data}
        self.assertIn("Test Event", returned_titles)
        self.assertIn("Other Event", returned_titles)


class SearchEventsTests(BaseEventTestCase):
    """
    def test_user_can_search_events_by_title(self):
        request = self.factory.get("/events/search/?q=Test")
        force_authenticate(request, user=self.attendee_user)

        response = Get_Search_Events.as_view()(request)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["title"], "Test Event")
    """

    def test_user_can_search_events_by_location(self):
        request = self.factory.get("/events/search/?q=New York")
        force_authenticate(request, user=self.attendee_user)

        response = Get_Search_Events.as_view()(request)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["title"], "Other Event")


class GetAttendeesTests(BaseEventTestCase):
    def setUp(self):
        super().setUp()
        Ticket.objects.create(user=self.attendee_user, event=self.event)

    def test_organizer_can_get_attendees_for_own_event(self):
        request = self.factory.get(f"/events/attendees/{self.event.event_id}/")
        force_authenticate(request, user=self.organizer_user)

        response = Get_Attendees_View.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["event_id"], self.event.event_id)
        self.assertEqual(len(response.data["attendees"]), 1)
        self.assertEqual(response.data["attendees"][0]["email"], "attendee@example.com")

    def test_attendee_cannot_get_attendees(self):
        request = self.factory.get(f"/events/attendees/{self.event.event_id}/")
        force_authenticate(request, user=self.attendee_user)

        response = Get_Attendees_View.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_other_organizer_should_not_get_attendees_for_event_they_do_not_own(self):
        request = self.factory.get(f"/events/attendees/{self.event.event_id}/")
        force_authenticate(request, user=self.other_organizer_user)

        response = Get_Attendees_View.as_view()(request, event_id=self.event.event_id)

        # This is the behavior you probably WANT.
        # If this test fails with 200, your view needs an ownership check.
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class RegisterForEventTests(BaseEventTestCase):
    def test_user_can_register_for_event(self):
        request = self.factory.post(f"/events/register/{self.event.event_id}/")
        force_authenticate(request, user=self.attendee_user)

        response = Register_For_Event_View.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Ticket.objects.filter(user=self.attendee_user, event=self.event).count(), 1)

    def test_user_cannot_register_twice(self):
        Ticket.objects.create(user=self.attendee_user, event=self.event)

        request = self.factory.post(f"/events/register/{self.event.event_id}/")
        force_authenticate(request, user=self.attendee_user)

        response = Register_For_Event_View.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)

    def test_user_cannot_register_when_event_is_full(self):
        Ticket.objects.create(user=self.attendee_user, event=self.event)
        Ticket.objects.create(user=self.other_attendee_user, event=self.event)

        late_user = User.objects.create_user(
            email="late@example.com",
            password="Passw0rd!123",
            first_name="Late",
            last_name="User",
        )

        request = self.factory.post(f"/events/register/{self.event.event_id}/")
        force_authenticate(request, user=late_user)

        response = Register_For_Event_View.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(response.data["detail"], "Event is full.")


class GetMyTicketsTests(BaseEventTestCase):
    def setUp(self):
        super().setUp()
        self.ticket = Ticket.objects.create(user=self.attendee_user, event=self.event)

    def test_user_can_get_their_ticket_records(self):
        request = self.factory.get("/events/my-tickets/")
        force_authenticate(request, user=self.attendee_user)

        response = Get_My_Tickets.as_view()(request)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)


class UnregisterForEventTests(BaseEventTestCase):
    def setUp(self):
        super().setUp()
        Ticket.objects.create(user=self.attendee_user, event=self.event)

    def test_user_can_unregister_for_event(self):
        request = self.factory.post(f"/events/unregister/{self.event.event_id}/")
        force_authenticate(request, user=self.attendee_user)

        response = Unregister_For_Event_View.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Ticket.objects.filter(user=self.attendee_user, event=self.event).exists())

    def test_user_cannot_unregister_if_not_registered(self):
        request = self.factory.post(f"/events/unregister/{self.other_event.event_id}/")
        force_authenticate(request, user=self.attendee_user)

        response = Unregister_For_Event_View.as_view()(request, event_id=self.other_event.event_id)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data["detail"], "Not registered.")
        
        
class GetRemainingCapacityTests(BaseEventTestCase):
    def test_remaining_capacity_no_registrations(self):
        request = self.factory.get(f"/events/{self.event.event_id}/remaining-capacity/")
        force_authenticate(request, user=self.attendee_user)

        response = Get_Event_Remaining_Capacity.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["capacity"], 2)
        self.assertEqual(response.data["registered"], 0)
        self.assertEqual(response.data["remaining_capacity"], 2)

    def test_remaining_capacity_after_one_registration(self):
        Ticket.objects.create(user=self.attendee_user, event=self.event)

        request = self.factory.get(f"/events/{self.event.event_id}/remaining-capacity/")
        force_authenticate(request, user=self.attendee_user)

        response = Get_Event_Remaining_Capacity.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["registered"], 1)
        self.assertEqual(response.data["remaining_capacity"], 1)

    def test_remaining_capacity_full_event(self):
        Ticket.objects.create(user=self.attendee_user, event=self.event)
        Ticket.objects.create(user=self.other_attendee_user, event=self.event)

        request = self.factory.get(f"/events/{self.event.event_id}/remaining-capacity/")
        force_authenticate(request, user=self.attendee_user)

        response = Get_Event_Remaining_Capacity.as_view()(request, event_id=self.event.event_id)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["registered"], 2)
        self.assertEqual(response.data["remaining_capacity"], 0)
            
        
        

class UpdateEventTests(BaseEventTestCase):
    def test_organizer_can_patch_event_if_view_is_configured_for_event_id(self):
#        This test assumes:
#        1. your serializer allows title updates
#        2. your URL/view is wired so Update_Event_View can look up by event_id
#        3. you may still want ownership checks in the actual view
        request = self.factory.patch(
            f"/events/update/{self.event.event_id}/",
            {"title": "Updated Event Title"},
            format="json",
        )
        force_authenticate(request, user=self.organizer_user)

        response = Update_Event_View.as_view()(request, pk=self.event.pk)

        self.assertIn(response.status_code, [status.HTTP_200_OK, status.HTTP_202_ACCEPTED])

        self.event.refresh_from_db()
        self.assertEqual(self.event.title, "Updated Event Title")

""" 
class GetMyJoinedEventsTests(BaseEventTestCase):
    def setUp(self):
        super().setUp()
        Ticket.objects.create(user=self.attendee_user, event=self.event)

    def test_user_can_get_joined_events(self):
        request = self.factory.get("/events/my-events/")
        force_authenticate(request, user=self.attendee_user)

        response = Get_My_Events_View.as_view()(request)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["title"], "Test Event")
"""
