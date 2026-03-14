from django.test import TestCase
from rest_framework import status
from rest_framework.test import APITestCase
from django.urls import reverse

from events.models import Event
from events.models import Ticket

import datetime


class TestEvents(APITestCase):
    def setUp(self):
        # Test entries
        date_string = "2026-05-05 10:00:00"
        format_string = "%Y-%m-%d %H:%M:%S"
        event_time = datetime.strptime(date_string, format_string)

        Event.objects.create(title="eventtest1", description="Testing event API", datetime=event_time, 
                             location="San Francisco", capacity=100, created_at=datetime.datetime.now(), 
                             organizer_id="not_real_org_id")
        Ticket.objects.create(created_at=datetime.datetime.now(), event_id=2, user_id="not_real_user_id")

    def test_get_products_list(self):
        url = reverse('product-list')
        response = self.client.get(url, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        self.assertEqual(response.data[0]['name'], 'Laptop')

    def test_create_product(self):

        url = reverse('product-list')
        data = {'name': 'Keyboard', 'price': 50}
        response = self.client.post(url, data, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Event.objects.count(), 3)
        self.assertEqual(response.data['name'], 'Keyboard')
